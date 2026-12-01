-- =============================================================================
-- CONSULTAS SQL DE VALIDACIÓN DEL DASHBOARD DECISIONAL
-- =============================================================================

-- 1. Validación de los 5 KPIs principales por escenario
WITH base_stats AS (
    SELECT COUNT(*) AS base_prioritized
    FROM decision_results
    WHERE scenario_id = 'base' AND decision = 'PRIORITARIO'
)
SELECT
    d.scenario_id,
    COUNT(*) AS entidades_evaluadas,
    SUM(CASE WHEN d.decision = 'PRIORITARIO' THEN 1 ELSE 0 END) AS paises_priorizados,
    ROUND((SUM(CASE WHEN d.decision = 'PRIORITARIO' THEN 1 ELSE 0 END)::numeric / COUNT(*)) * 100, 2) AS tasa_priorizacion_pct,
    ROUND(AVG(d.priority_index)::numeric, 4) AS indice_prioridad_medio,
    SUM(CASE WHEN d.decision = 'PRIORITARIO' THEN 1 ELSE 0 END) - b.base_prioritized AS variacion_vs_base
FROM decision_results d
CROSS JOIN base_stats b
GROUP BY d.scenario_id, b.base_prioritized
ORDER BY d.scenario_id;

-- 2. Validación de coincidencia exacta entre base y test_2_duplicate_html (Conservación)
SELECT
    b.country_key,
    b.priority_rank AS rank_base,
    t2.priority_rank AS rank_test2,
    b.priority_index AS idx_base,
    t2.priority_index AS idx_test2,
    b.decision AS dec_base,
    t2.decision AS dec_test2
FROM decision_results b
JOIN decision_results t2
  ON b.country_key = t2.country_key
WHERE b.scenario_id = 'base'
  AND t2.scenario_id = 'test_2_duplicate_html'
ORDER BY b.priority_rank;

-- 3. Validación de cambio de decisión en test_1_change_decision (CHILE entra a PRIORITARIO)
SELECT
    b.country_key,
    b.avg_score AS avg_base,
    t1.avg_score AS avg_test1,
    b.decision AS dec_base,
    t1.decision AS dec_test1,
    b.priority_rank AS rank_base,
    t1.priority_rank AS rank_test1
FROM decision_results b
JOIN decision_results t1
  ON b.country_key = t1.country_key
WHERE b.scenario_id = 'base'
  AND t1.scenario_id = 'test_1_change_decision'
ORDER BY t1.priority_rank;

-- 4. Validación del simulador con umbrales relajados (avg_score >= 7.5 y employability_index >= 0.60)
SELECT
    country_key,
    avg_score,
    employability_index,
    decision AS decision_original,
    CASE
        WHEN has_match AND avg_score >= 7.5 AND employability_index >= 0.60 THEN 'PRIORITARIO'
        ELSE 'NO_PRIORITARIO'
    END AS decision_simulada
FROM decision_results
WHERE scenario_id = 'base'
ORDER BY priority_rank;
