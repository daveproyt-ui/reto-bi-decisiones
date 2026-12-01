import os
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
from psycopg2.extras import RealDictCursor

app = FastAPI(
    title="BecaRadar BI · API del Dashboard Decisional",
    description="Conecta PostgreSQL con el dashboard interactivo y el simulador de decisiones.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_conn():
    return psycopg2.connect(
        host=os.getenv("PGHOST", "localhost"),
        port=int(os.getenv("PGPORT", "5432")),
        dbname=os.getenv("PGDATABASE", "bi_etl_db"),
        user=os.getenv("PGUSER", "postgres"),
        password=os.getenv("PGPASSWORD", ""),
        cursor_factory=RealDictCursor,
    )


@app.get("/api/health")
def health_check():
    try:
        with get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT COUNT(*) AS total FROM decision_results;")
                row = cur.fetchone()
        return {"status": "ok", "records_in_pg": row["total"]}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Error de conexión a PostgreSQL: {exc}")


@app.get("/api/dashboard")
def get_dashboard(
    scenario_id: str = Query("base", description="Escenario activo: base, test_1_change_decision, test_2_duplicate_html"),
    decision: str = Query("ALL", description="Filtro OLAP slice/dice por decisión: ALL, PRIORITARIO, NO_PRIORITARIO"),
    visa_ease: str = Query("ALL", description="Filtro OLAP por facilidad de visa: ALL, Alta, Media"),
    min_score_filter: float = Query(0.0, description="Filtro de puntuación académica mínima"),
    sim_min_avg_score: float = Query(8.0, description="Parámetro simulador: umbral de avg_score"),
    sim_min_employability: float = Query(0.60, description="Parámetro simulador: umbral de employability_index"),
):
    query_entities = """
        SELECT
            scenario_id,
            priority_rank,
            country_key,
            program_count,
            ROUND(avg_score::numeric, 4) AS avg_score,
            ROUND(COALESCE(employability_index, 0)::numeric, 4) AS employability_index,
            COALESCE(visa_ease, 'Sin dato') AS visa_ease,
            has_match,
            ROUND(priority_index::numeric, 4) AS priority_index,
            decision AS original_decision,
            TO_CHAR(updated_at, 'YYYY-MM-DD HH24:MI:SS') AS last_updated
        FROM decision_results
        WHERE scenario_id = %s
          AND avg_score >= %s
        ORDER BY priority_rank ASC;
    """

    query_scenarios = """
        SELECT
            scenario_id,
            country_key,
            ROUND(avg_score::numeric, 4) AS avg_score,
            ROUND(COALESCE(employability_index, 0)::numeric, 4) AS employability_index,
            ROUND(priority_index::numeric, 4) AS priority_index,
            decision,
            priority_rank
        FROM decision_results
        ORDER BY country_key, scenario_id;
    """

    try:
        with get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(query_entities, (scenario_id, min_score_filter))
                rows = cur.fetchall()

                cur.execute(
                    "SELECT COUNT(*) AS cnt FROM decision_results WHERE scenario_id = 'base' AND decision = 'PRIORITARIO';"
                )
                base_prioritized = cur.fetchone()["cnt"]

                cur.execute(query_scenarios)
                all_scenarios = cur.fetchall()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Error consultando PostgreSQL: {exc}")

    enriched = []
    for r in rows:
        if visa_ease != "ALL" and r["visa_ease"] != visa_ease:
            continue

        avg_s = float(r["avg_score"])
        emp_i = float(r["employability_index"])
        sim_decision = (
            "PRIORITARIO"
            if (r["has_match"] and avg_s >= sim_min_avg_score and emp_i >= sim_min_employability)
            else "NO_PRIORITARIO"
        )

        item = {
            **r,
            "avg_score": avg_s,
            "employability_index": emp_i,
            "priority_index": float(r["priority_index"]),
            "simulated_decision": sim_decision,
            "changed_in_sim": sim_decision != r["original_decision"],
        }

        if decision != "ALL" and item["simulated_decision"] != decision:
            continue

        enriched.append(item)

    total_entities = len(enriched)
    sim_prioritized = sum(1 for x in enriched if x["simulated_decision"] == "PRIORITARIO")
    orig_prioritized = sum(1 for x in enriched if x["original_decision"] == "PRIORITARIO")
    avg_priority_idx = round(sum(x["priority_index"] for x in enriched) / total_entities, 4) if total_entities else 0.0
    prioritization_rate = round((sim_prioritized / total_entities) * 100, 2) if total_entities else 0.0
    last_updated = enriched[0]["last_updated"] if enriched else None

    return {
        "scenario_id": scenario_id,
        "last_updated": last_updated,
        "kpis": {
            "entities_evaluated": total_entities,
            "prioritized_count": sim_prioritized,
            "original_prioritized_count": orig_prioritized,
            "prioritization_rate_pct": prioritization_rate,
            "avg_priority_index": avg_priority_idx,
            "delta_vs_base": sim_prioritized - base_prioritized,
        },
        "entities": enriched,
        "scenario_comparison": [
            {
                **s,
                "avg_score": float(s["avg_score"]),
                "employability_index": float(s["employability_index"]),
                "priority_index": float(s["priority_index"]),
            }
            for s in all_scenarios
        ],
    }


@app.get("/api/entities/{country_key}/programs")
def get_country_programs(
    country_key: str,
    scenario_id: str = Query("base"),
):
    sql = """
        SELECT program_id, program_title, source_page, ROUND(score::numeric, 2) AS score
        FROM program_details
        WHERE scenario_id = %s AND country_key = %s
        ORDER BY score DESC, program_id ASC;
    """
    try:
        with get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, (scenario_id, country_key.upper()))
                programs = cur.fetchall()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Error en drill-down: {exc}")

    return {
        "scenario_id": scenario_id,
        "country_key": country_key.upper(),
        "programs": [{**p, "score": float(p["score"])} for p in programs],
    }
