# BecaRadar BI · Del ETL al Dashboard Decisional

Aplicación web de Inteligencia de Negocios desarrollada con **FastAPI + PostgreSQL + React (Tailwind CSS + Recharts)** que transforma los resultados del proceso ETL (*Reto ETL: dos fuentes, una decisión*) en un tablero interactivo para priorizar destinos internacionales de posgrado.

## Problema, Audiencia y Objetivo
- **Audiencia:** Comité de Becas y Movilidad Internacional.
- **Objetivo:** Seleccionar y priorizar países (`PRIORITARIO` vs. `NO_PRIORITARIO`) combinando la calidad académica promedio (`avg_score >= 8.0`) y el índice de empleabilidad (`employability_index >= 0.60`), comparando tres escenarios independientes y permitiendo simular cambios de umbrales sin alterar PostgreSQL.

## Arquitectura y Tecnologías
- **Base de datos:** PostgreSQL (`decision_results` y `program_details`).
- **Backend:** Python 3.11, FastAPI, `psycopg2-binary`.
- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, Lucide Icons.

## Inicialización de la Base de Datos (PostgreSQL)
1. Cree la base de datos en PostgreSQL:
   ```sql
   CREATE DATABASE bi_etl_db;
   ```
2. Cargue las tablas y los tres escenarios (`base`, `test_1_change_decision`, `test_2_duplicate_html`):
   ```bash
   psql -U postgres -d bi_etl_db -f database/datos.sql
   ```

## Instalación y Ejecución
### 1. Backend (API FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
export PGHOST=localhost PGPORT=5432 PGDATABASE=bi_etl_db PGUSER=postgres PGPASSWORD=tu_clave
uvicorn main:app --reload --port 8000
```

### 2. Frontend (Dashboard React)
```bash
cd frontend
npm install
npm run dev
```
Abra `http://localhost:5173` en su navegador.

## Funcionalidades Implementadas
- **Conexión real a PostgreSQL** desde FastAPI sin credenciales expuestas en frontend.
- **5 KPIs dinámicos:** Entidades Evaluadas, Países Priorizados, Tasa de Priorización, Índice de Prioridad Medio y Variación vs. Base.
- **3 Visualizaciones analíticas:** Barras horizontales ordenadas, gráfico de dispersión con líneas de umbral y comparación agrupada entre los 3 escenarios.
- **Operaciones OLAP:** *Slice* por escenario, *Dice* por clasificación/visa/score mínimo, *Drill-down* al detalle de programas por país y *Roll-up* a la vista agregada.
- **Simulador interactivo:** Sliders independientes para `avg_score` y `employability_index` con comparación frente a selección original y botón de restablecimiento.

## Documentación Complementaria y Evidencias
- [Diseño y preguntas de negocio](docs/diseno.md)
- [Wireframe inicial](docs/wireframe.svg)
- [Diccionario de KPIs](docs/indicadores.md)
- [Validaciones SQL vs. Dashboard](docs/validaciones.md)
- [Hallazgos y recomendaciones](docs/hallazgos.md)
- [Consultas SQL de validación](database/validaciones.sql)
- **Capturas de pantalla:** Ver carpeta `screenshots/` (agregue aquí sus capturas tras levantar la app).
- **Video de demostración:** `[AGREGAR_ENLACE_PUBLICO_AL_VIDEO_AQUI]`
