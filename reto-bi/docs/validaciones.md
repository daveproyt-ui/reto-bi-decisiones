# Validación de Resultados (SQL vs. Dashboard)

| # | Condición Evaluada | Resultado Esperado | Resultado Observado | Evidencia |
| :- | :--- | :--- | :--- | :--- |
| 1 | KPIs escenario `base` con umbrales `8.0` y `0.60` | Evaluadas: `6`, Priorizados: `3`, Tasa: `50.0%`, Índice Medio: `7.0733`, Var: `0` | Coincide exactamente con consulta `database/validaciones.sql` (#1) | `ALEMANIA`, `CANADA`, `ESPANA` priorizados |
| 2 | Escenario `test_1_change_decision` | `CHILE` sube `avg_score` a `8.6000` e ingresa en puesto `#4` (`PRIORITARIO`); priorizados = `4` (`+1` vs base) | Coincide con consulta `database/validaciones.sql` (#3) | `CHILE` muestra etiqueta `(cambió)` respecto a base |
| 3 | Escenario `test_2_duplicate_html` | `0` diferencias en `priority_rank`, `priority_index` y `decision` frente a `base` | Coincide con consulta `database/validaciones.sql` (#2) | Barras de Base y Conservación idénticas |
| 4 | Simulador con `avg_score >= 7.5` y `employability_index >= 0.60` en `base` | `CHILE` (`7.70`, `0.64`) pasa a `PRIORITARIO` (`4` seleccionados); PostgreSQL permanece intacto | Dashboard muestra 4 seleccionados; al recargar vuelve a `3` | Consulta `database/validaciones.sql` (#4) |
| 5 | Selección sin resultados (`Score mínimo filtro = 9.0` + `Clasificación = NO_PRIORITARIO`) | Mensaje claro de estado vacío sin errores de renderizado | Se despliega alerta informativa indicando ausencia de coincidencias | Probado en barra de filtros OLAP |
