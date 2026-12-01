# Hallazgos Analíticos, Recomendaciones y Limitaciones

## Hallazgo 1 · El umbral académico (`avg_score >= 8.0`) es el principal factor de exclusión en el escenario Base
- **Situación observada:** De los 6 países con programas en el catálogo, 5 superan o rozan el umbral de empleabilidad (`0.60`), pero solo 3 alcanzan `avg_score >= 8.0`.
- **Indicador y valores:** En `base` (sin filtros restrictivos), `ALEMANIA` (`8.90`, emp. `0.85`, idx `8.7400`), `CANADA` (`8.40`, emp. `0.81`, idx `8.2800`) y `ESPANA` (`8.60`, emp. `0.72`, idx `8.0400`) son `PRIORITARIO`. `CHILE` (`7.70`, emp. `0.64`) y `MEXICO` (`7.30`, emp. `0.58`) quedan en `NO_PRIORITARIO`, mientras `PERU` (`7.50`, sin dato de empleabilidad) queda excluido por falta de cruce en Fuente B.
- **Limitación:** El catálogo evaluado contiene entre 1 y 2 programas por país, por lo que una sola actualización de calificación altera significativamente el promedio simple.

## Hallazgo 2 · Sensibilidad ante reacreditaciones vs. inmunidad ante duplicados HTML
- **Situación observada:** Al elevar la puntuación de los dos programas de `CHILE` a `8.60` (`test_1_change_decision`), el país ingresa a `PRIORITARIO` en el puesto `#4` con `priority_index = 7.7200`, elevando la tasa de priorización de `50.0%` a `66.67%`. Por el contrario, en `test_2_duplicate_html`, duplicar el bloque HTML `PRG-204` de `CANADA` no modifica ni su conteo (`2`) ni su índice (`8.2800`).
- **Limitación:** Los escenarios son variantes aisladas de prueba y no representan evolución temporal histórica.

## Acción Recomendada
- **Propuesta:** Implementar una revisión semestral de calificaciones de programas para destinos en franja de borde (`avg_score` entre `7.5` y `7.9`, como `CHILE`) antes de publicar la convocatoria final de becas, manteniendo activa la regla de deduplicación automática `(country_key, program_id, title_key)` en el pipeline ETL.
- **Responsable:** Coordinador Académico del Comité de Becas junto con el Analista de Inteligencia de Negocios.
- **Nota metodológica:** La relación entre puntuación del catálogo y empleabilidad es descriptiva; no debe asumirse causalidad directa sin seguimiento de egresados.
