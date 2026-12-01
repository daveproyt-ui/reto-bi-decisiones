import React, { useEffect, useMemo, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ReferenceLine, Legend, Cell
} from 'recharts'
import { RotateCcw, Sliders, Database, CheckCircle2, AlertTriangle, Search } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const SCENARIO_LABELS = {
  base: 'Escenario 1 · Base (Original)',
  test_1_change_decision: 'Escenario 2 · Cambio que altera decisión',
  test_2_duplicate_html: 'Escenario 3 · Cambio que conserva decisión'
}

export default function App() {
  const [scenarioId, setScenarioId] = useState('base')
  const [decisionFilter, setDecisionFilter] = useState('ALL')
  const [visaFilter, setVisaFilter] = useState('ALL')
  const [minScoreFilter, setMinScoreFilter] = useState(0)

  // Parámetros del simulador (no modifican PostgreSQL)
  const [simAvgScore, setSimAvgScore] = useState(8.0)
  const [simEmployability, setSimEmployability] = useState(0.60)

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Drill-down por entidad
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [countryPrograms, setCountryPrograms] = useState([])
  const [loadingDrill, setLoadingDrill] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const params = new URLSearchParams({
      scenario_id: scenarioId,
      decision: decisionFilter,
      visa_ease: visaFilter,
      min_score_filter: String(minScoreFilter),
      sim_min_avg_score: String(simAvgScore),
      sim_min_employability: String(simEmployability)
    })

    fetch(`${API_BASE}/api/dashboard?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((json) => {
        setData(json)
        setLoading(false)
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError('No se pudo conectar con la API o PostgreSQL. Verifique que el backend esté activo.')
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [scenarioId, decisionFilter, visaFilter, minScoreFilter, simAvgScore, simEmployability])

  const handleResetFilters = () => {
    setDecisionFilter('ALL')
    setVisaFilter('ALL')
    setMinScoreFilter(0)
    setSelectedCountry(null)
  }

  const handleResetSimulator = () => {
    setSimAvgScore(8.0)
    setSimEmployability(0.60)
  }

  const handleDrillDown = (countryKey) => {
    setSelectedCountry(countryKey)
    setLoadingDrill(true)
    fetch(`${API_BASE}/api/entities/${countryKey}/programs?scenario_id=${scenarioId}`)
      .then((r) => r.json())
      .then((json) => {
        setCountryPrograms(json.programs || [])
        setLoadingDrill(false)
      })
      .catch(() => {
        setCountryPrograms([])
        setLoadingDrill(false)
      })
  }

  // Datos transformados para el gráfico comparativo de los 3 escenarios
  const scenarioChartData = useMemo(() => {
    if (!data?.scenario_comparison) return []
    const byCountry = {}
    for (const row of data.scenario_comparison) {
      if (!byCountry[row.country_key]) {
        byCountry[row.country_key] = { country_key: row.country_key }
      }
      byCountry[row.country_key][row.scenario_id] = row.priority_index
    }
    return Object.values(byCountry)
  }, [data])

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Encabezado */}
      <header className="bg-slate-900 text-white px-6 py-4 shadow">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-400" />
              BecaRadar BI · Priorización de Destinos de Posgrado
            </h1>
            <p className="text-xs text-slate-300">
              Escenario activo: <span className="font-semibold text-emerald-300">{SCENARIO_LABELS[scenarioId]}</span>
              {data?.last_updated ? ` · Última actualización PG: ${data.last_updated}` : ''}
            </p>
          </div>
          <div className="text-xs bg-slate-800 px-3 py-1.5 rounded border border-slate-700">
            Regla base: Avg Score ≥ 8.0 &amp; Empleabilidad ≥ 0.60
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Barra de controles OLAP (Slice & Dice) */}
        <section className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Escenario (Slice)</label>
            <select
              value={scenarioId}
              onChange={(e) => { setScenarioId(e.target.value); setSelectedCountry(null) }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="base">1. Base (Original)</option>
              <option value="test_1_change_decision">2. Cambio (Altera decisión)</option>
              <option value="test_2_duplicate_html">3. Conservación (Duplicado HTML)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Clasificación (Dice)</label>
            <select
              value={decisionFilter}
              onChange={(e) => setDecisionFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="ALL">Todas las clasificaciones</option>
              <option value="PRIORITARIO">Solo PRIORITARIO</option>
              <option value="NO_PRIORITARIO">Solo NO_PRIORITARIO</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Facilidad de Visa</label>
            <select
              value={visaFilter}
              onChange={(e) => setVisaFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="ALL">Todas</option>
              <option value="Alta">Alta</option>
              <option value="Media">Media</option>
              <option value="Sin dato">Sin dato</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Score mínimo filtro: {minScoreFilter.toFixed(1)}
            </label>
            <input
              type="range"
              min="0"
              max="9"
              step="0.5"
              value={minScoreFilter}
              onChange={(e) => setMinScoreFilter(parseFloat(e.target.value))}
              className="w-full accent-slate-800"
            />
          </div>

          <div>
            <button
              onClick={handleResetFilters}
              className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-sm px-3 py-2 rounded-lg border border-slate-300 transition"
            >
              <RotateCcw className="w-4 h-4" /> Restablecer vista
            </button>
          </div>
        </section>

        {/* Estado de error o carga */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center gap-3 text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading && !data ? (
          <div className="text-center py-12 text-slate-500 text-sm">Consultando datos en PostgreSQL...</div>
        ) : data && (
          <>
            {/* 5 Tarjetas de KPI */}
            <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <KpiCard title="Entidades Evaluadas" value={data.kpis.entities_evaluated} subtitle="Países en vista activa" />
              <KpiCard title="Países Priorizados" value={data.kpis.prioritized_count} subtitle={`Original escenario: ${data.kpis.original_prioritized_count}`} highlight />
              <KpiCard title="Tasa de Priorización" value={`${data.kpis.prioritization_rate_pct}%`} subtitle="Sobre entidades filtradas" />
              <KpiCard title="Índice Prioridad Medio" value={data.kpis.avg_priority_index.toFixed(2)} subtitle="Escala compuesta (0-10)" />
              <KpiCard
                title="Variación vs. Base"
                value={`${data.kpis.delta_vs_base >= 0 ? '+' : ''}${data.kpis.delta_vs_base}`}
                subtitle="Diferencia en priorizados"
              />
            </section>

            {/* Estado vacío si los filtros no arrojan entidades */}
            {data.entities.length === 0 ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-6 rounded-xl text-center space-y-2">
                <p className="font-semibold">Ningún país coincide con la combinación actual de filtros.</p>
                <p className="text-xs">Pruebe reducir el filtro de score mínimo o restablecer los filtros activos.</p>
              </div>
            ) : (
              <>
                {/* Fila 1 de Gráficos: Barras ordenadas + Dispersión */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-sm font-bold text-slate-800 mb-1">1. Ranking por Índice de Prioridad (Comparación de entidades)</h2>
                    <p className="text-xs text-slate-500 mb-4">Verde: PRIORITARIO en simulación · Gris: NO_PRIORITARIO</p>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.entities} layout="vertical" margin={{ left: 20, right: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" domain={[0, 10]} />
                          <YAxis type="category" dataKey="country_key" width={85} tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey="priority_index" name="Priority Index" radius={[0, 6, 6, 0]}>
                            {data.entities.map((entry) => (
                              <Cell
                                key={entry.country_key}
                                fill={entry.simulated_decision === 'PRIORITARIO' ? '#059669' : '#94a3b8'}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-sm font-bold text-slate-800 mb-1">2. Relación Calidad Académica vs. Empleabilidad (Dispersión)</h2>
                    <p className="text-xs text-slate-500 mb-4">Líneas punteadas indican los umbrales activos del simulador</p>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" dataKey="avg_score" name="Avg Score" domain={[6.5, 9.5]} />
                          <YAxis type="number" dataKey="employability_index" name="Empleabilidad" domain={[0, 1]} />
                          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                          <ReferenceLine x={simAvgScore} stroke="#dc2626" strokeDasharray="4 4" />
                          <ReferenceLine y={simEmployability} stroke="#2563eb" strokeDasharray="4 4" />
                          <Scatter name="Países" data={data.entities} fill="#0f172a">
                            {data.entities.map((entry) => (
                              <Cell
                                key={entry.country_key}
                                fill={entry.simulated_decision === 'PRIORITARIO' ? '#059669' : '#f59e0b'}
                              />
                            ))}
                          </Scatter>
                        </ScatterChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </section>

                {/* Fila 2: Comparación de 3 Escenarios + Simulador Interactivo */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-sm font-bold text-slate-800 mb-1">3. Comparación entre Escenarios Independientes</h2>
                    <p className="text-xs text-slate-500 mb-4">
                      Contrasta Base vs. Cambio (Chile sube) vs. Conservación (Duplicado HTML interceptado)
                    </p>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={scenarioChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="country_key" tick={{ fontSize: 12 }} />
                          <YAxis domain={[0, 10]} />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="base" name="1. Base" fill="#334155" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="test_1_change_decision" name="2. Cambio" fill="#059669" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="test_2_duplicate_html" name="3. Conservación" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Simulador interactivo */}
                  <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                          <Sliders className="w-4 h-4 text-emerald-600" /> Simulador de Decisión
                        </h2>
                        <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-medium">
                          Sin alterar PG
                        </span>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium mb-1">
                          <span>Umbral Avg Score:</span>
                          <span className="font-bold text-slate-900">{simAvgScore.toFixed(2)} / 10</span>
                        </div>
                        <input
                          type="range"
                          min="6.5"
                          max="9.2"
                          step="0.1"
                          value={simAvgScore}
                          onChange={(e) => setSimAvgScore(parseFloat(e.target.value))}
                          className="w-full accent-emerald-600"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium mb-1">
                          <span>Umbral Empleabilidad:</span>
                          <span className="font-bold text-slate-900">{simEmployability.toFixed(2)}</span>
                        </div>
                        <input
                          type="range"
                          min="0.40"
                          max="0.90"
                          step="0.02"
                          value={simEmployability}
                          onChange={(e) => setSimEmployability(parseFloat(e.target.value))}
                          className="w-full accent-emerald-600"
                        />
                      </div>

                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 grid grid-cols-2 gap-2 text-center">
                        <div>
                          <p className="text-[11px] text-slate-500">SELECCIÓN ORIGINAL</p>
                          <p className="text-xl font-bold text-slate-800">{data.kpis.original_prioritized_count}</p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-500">SELECCIÓN SIMULADA</p>
                          <p className="text-xl font-bold text-emerald-600">{data.kpis.prioritized_count}</p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleResetSimulator}
                      className="mt-4 w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 rounded-lg transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Restablecer valores originales (8.0 / 0.60)
                    </button>
                  </div>
                </section>

                {/* Tabla de detalle + Drill-down */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-bold text-slate-800">Tabla de Detalle y Prioridad por País</h2>
                        <p className="text-xs text-slate-500">Haga clic en un país para inspeccionar sus programas (Drill-down)</p>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100 text-slate-600 uppercase">
                          <tr>
                            <th className="px-4 py-3">Rank</th>
                            <th className="px-4 py-3">País</th>
                            <th className="px-4 py-3">Prog.</th>
                            <th className="px-4 py-3">Avg Score</th>
                            <th className="px-4 py-3">Empleab.</th>
                            <th className="px-4 py-3">Priority Idx</th>
                            <th className="px-4 py-3">Decisión Simulada</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {data.entities.map((row) => (
                            <tr
                              key={row.country_key}
                              onClick={() => handleDrillDown(row.country_key)}
                              className={`cursor-pointer hover:bg-slate-50 transition ${
                                selectedCountry === row.country_key ? 'bg-emerald-50/70' : ''
                              }`}
                            >
                              <td className="px-4 py-3 font-bold">#{row.priority_rank}</td>
                              <td className="px-4 py-3 font-semibold text-slate-900">{row.country_key}</td>
                              <td className="px-4 py-3">{row.program_count}</td>
                              <td className="px-4 py-3">{row.avg_score.toFixed(2)}</td>
                              <td className="px-4 py-3">{row.has_match ? row.employability_index.toFixed(2) : 'Sin dato'}</td>
                              <td className="px-4 py-3 font-semibold">{row.priority_index.toFixed(4)}</td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                                    row.simulated_decision === 'PRIORITARIO'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {row.simulated_decision}
                                  {row.changed_in_sim && <span className="text-[10px] underline ml-1">(cambió)</span>}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Panel lateral Drill-down */}
                  <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-1">
                      <Search className="w-4 h-4 text-slate-600" /> Exploración de Detalle (Drill-down)
                    </h2>
                    {!selectedCountry ? (
                      <p className="text-xs text-slate-500 mt-4">
                        Seleccione cualquier fila en la tabla de países para visualizar los programas de posgrado que componen su promedio académico.
                      </p>
                    ) : loadingDrill ? (
                      <p className="text-xs text-slate-500 mt-4">Cargando programas de {selectedCountry}...</p>
                    ) : (
                      <div className="mt-3 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase text-emerald-700">{selectedCountry}</span>
                          <button
                            onClick={() => setSelectedCountry(null)}
                            className="text-[11px] text-slate-500 underline"
                          >
                            Volver (Roll-up)
                          </button>
                        </div>
                        <ul className="space-y-2">
                          {countryPrograms.map((p) => (
                            <li key={p.program_id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                              <div className="flex justify-between font-semibold text-slate-800">
                                <span>{p.program_id}</span>
                                <span className="text-emerald-700">Score: {p.score.toFixed(2)}</span>
                              </div>
                              <p className="text-slate-700 mt-1">{p.program_title}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5">Origen HTML: {p.source_page}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}

            {/* Hallazgos analíticos y acciones recomendadas */}
            <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-3">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Hallazgos Analíticos y Acción Recomendada
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="font-bold text-slate-900 mb-1">Hallazgo 1 · Filtro académico dominante</p>
                  <p>
                    En el escenario Base, Alemania (8.74), Canadá (8.28) y España (8.04) cumplen ambos umbrales (50% de priorización). Chile (7.70) y México (7.30) quedan fuera únicamente por promedio académico, mientras Perú carece de cruce en empleabilidad.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="font-bold text-slate-900 mb-1">Hallazgo 2 · Sensibilidad y robustez ETL</p>
                  <p>
                    En el Escenario 2, la actualización de Chile a 8.60 lo incorpora en el puesto #4 (Priority Index 7.72). En el Escenario 3, la duplicación de PRG-204 en Canadá no altera ningún indicador gracias a la deduplicación previa.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
                  <p className="font-bold text-emerald-900 mb-1">Acción Recomendada</p>
                  <p>
                    El coordinador académico debe auditar semestralmente las calificaciones de países cercanos al corte (7.5–7.9) antes de cerrar cupos, manteniendo bloqueada la ingesta de registros duplicados en PostgreSQL.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  )
}

function KpiCard({ title, value, subtitle, highlight = false }) {
  return (
    <div className={`p-4 rounded-xl shadow-sm border ${highlight ? 'bg-emerald-50/70 border-emerald-200' : 'bg-white border-slate-200'}`}>
      <p className="text-xs font-medium text-slate-500">{title}</p>
      <p className={`text-2xl font-bold mt-1 ${highlight ? 'text-emerald-700' : 'text-slate-900'}`}>{value}</p>
      <p className="text-[11px] text-slate-400 mt-1">{subtitle}</p>
    </div>
  )
}
