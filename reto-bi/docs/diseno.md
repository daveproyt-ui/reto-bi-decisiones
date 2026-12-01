# Diseño de la Solución Analítica

## 1. Definición de elementos clave
- **Audiencia:** Comité de Becas y Movilidad Internacional (coordinadores académicos y gestores de convenios).
- **Decisión:** Seleccionar qué países califican como `PRIORITARIO` para asignar becas de posgrado y establecer su orden de prioridad.
- **Alcance:** Táctico-estratégico (asignación de cupos por destino y calibración de políticas de selección).
- **Frecuencia:** En cada convocatoria semestral o actualización del catálogo de programas y del índice de empleabilidad.
- **Preguntas de negocio:**
  1. ¿Qué países cumplen simultáneamente los criterios de excelencia académica (`avg_score >= 8.0`) y empleabilidad (`employability_index >= 0.60`) en el escenario base?
  2. ¿Cómo varía la selección al incorporar actualizaciones reales de puntuaciones (`test_1_change_decision`) frente a registros duplicados en la fuente HTML (`test_2_duplicate_html`)?
  3. ¿Qué países entrarían o saldrían de la lista priorizada si el comité ajusta los umbrales de exigencia en el simulador?

## 2. Justificación del stack tecnológico
- **Base de datos (PostgreSQL):** Almacena de forma relacional los resultados agregados (`decision_results`) y el detalle granular por programa (`program_details`), asegurando integridad por `scenario_id`.
- **Backend (FastAPI + psycopg2):** Expone endpoints REST limpios, ejecuta consultas parametrizadas sin exponer credenciales en el navegador y recalcula simulaciones en memoria sin mutar los datos originales de PostgreSQL.
- **Frontend (React + Tailwind CSS + Recharts):** Permite construir un dashboard personalizado, responsive y reactivo con operaciones OLAP (*slice*, *dice*, *drill-down*, *roll-up*) y un simulador interactivo.
