'use client'
import { useState, useMemo } from 'react'
import { useApp } from '@/contexts/AppContext'
import { formatDate } from '@/lib/utils'
import { FileText, Download, TrendingUp, Users, Truck, Package } from 'lucide-react'

export default function Relatorios() {
  const { trips, drivers, vehicles } = useApp()
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [groupBy, setGroupBy] = useState<'motorista' | 'veiculo' | 'dia'>('motorista')

  const finalizadas = trips.filter(t => t.status === 'finalizada')

  const filtered = useMemo(() => {
    return finalizadas.filter(t => {
      if (dateFrom && t.date < dateFrom) return false
      if (dateTo && t.date > dateTo) return false
      return true
    })
  }, [finalizadas, dateFrom, dateTo])

  const totalKm = filtered.reduce((acc, t) => acc + (t.totalKm ?? 0), 0)
  const totalEntregas = filtered.reduce((acc, t) => acc + t.deliveries.filter(d => d.status === 'entregue').length, 0)
  const totalNaoEntregues = filtered.reduce((acc, t) => acc + t.deliveries.filter(d => d.status === 'nao_entregue').length, 0)
  const totalViagens = filtered.length
  const txSucesso = totalEntregas + totalNaoEntregues > 0
    ? ((totalEntregas / (totalEntregas + totalNaoEntregues)) * 100).toFixed(1)
    : '0.0'

  const grouped = useMemo(() => {
    if (groupBy === 'motorista') {
      return drivers.map(d => {
        const v = filtered.filter(t => t.driverId === d.id)
        const km = v.reduce((acc, t) => acc + (t.totalKm ?? 0), 0)
        const entregues = v.reduce((acc, t) => acc + t.deliveries.filter(e => e.status === 'entregue').length, 0)
        const nao = v.reduce((acc, t) => acc + t.deliveries.filter(e => e.status === 'nao_entregue').length, 0)
        return { key: d.id, label: d.name, viagens: v.length, km, entregues, nao }
      }).filter(x => x.viagens > 0).sort((a, b) => b.entregues - a.entregues)
    }
    if (groupBy === 'veiculo') {
      return vehicles.map(v => {
        const ts = filtered.filter(t => t.vehicleId === v.id)
        const km = ts.reduce((acc, t) => acc + (t.totalKm ?? 0), 0)
        const entregues = ts.reduce((acc, t) => acc + t.deliveries.filter(e => e.status === 'entregue').length, 0)
        const nao = ts.reduce((acc, t) => acc + t.deliveries.filter(e => e.status === 'nao_entregue').length, 0)
        return { key: v.id, label: `${v.plate} — ${v.model}`, viagens: ts.length, km, entregues, nao }
      }).filter(x => x.viagens > 0).sort((a, b) => b.km - a.km)
    }
    // por dia
    const byDay: Record<string, { km: number; entregues: number; nao: number; viagens: number }> = {}
    for (const t of filtered) {
      if (!byDay[t.date]) byDay[t.date] = { km: 0, entregues: 0, nao: 0, viagens: 0 }
      byDay[t.date].km += t.totalKm ?? 0
      byDay[t.date].entregues += t.deliveries.filter(d => d.status === 'entregue').length
      byDay[t.date].nao += t.deliveries.filter(d => d.status === 'nao_entregue').length
      byDay[t.date].viagens += 1
    }
    return Object.entries(byDay)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, data]) => ({ key: date, label: formatDate(date), ...data }))
  }, [filtered, groupBy, drivers, vehicles])

  function exportCSV() {
    const header = 'Agrupamento,Viagens,KM Rodados,Entregas,Não Entregues\n'
    const rows = grouped.map(g => `${g.label},${g.viagens},${g.km},${g.entregues},${g.nao}`).join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `relatorio-${groupBy}-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Relatórios</h1>
          <p className="text-gray-500 text-sm">Análise de desempenho da operação</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 text-sm"
        >
          <Download size={16} /> Exportar CSV
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Data de</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Data até</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Agrupar por</label>
            <select value={groupBy} onChange={e => setGroupBy(e.target.value as typeof groupBy)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="motorista">Motorista</option>
              <option value="veiculo">Veículo</option>
              <option value="dia">Dia</option>
            </select>
          </div>
        </div>
      </div>

      {/* KPIs resumo */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <SummaryCard icon={<Truck size={18} className="text-blue-600" />} label="Viagens" value={totalViagens} />
        <SummaryCard icon={<Package size={18} className="text-green-600" />} label="Entregues" value={totalEntregas} />
        <SummaryCard icon={<Package size={18} className="text-red-500" />} label="Não entregues" value={totalNaoEntregues} />
        <SummaryCard icon={<TrendingUp size={18} className="text-purple-600" />} label="KM Total" value={`${totalKm.toLocaleString('pt-BR')} km`} />
        <SummaryCard icon={<TrendingUp size={18} className="text-orange-500" />} label="Taxa de sucesso" value={`${txSucesso}%`} />
      </div>

      {/* Tabela agrupada */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          {groupBy === 'motorista' && <Users size={18} className="text-blue-600" />}
          {groupBy === 'veiculo' && <Truck size={18} className="text-blue-600" />}
          {groupBy === 'dia' && <FileText size={18} className="text-blue-600" />}
          <h2 className="font-semibold text-gray-700 capitalize">Por {groupBy}</h2>
        </div>

        {grouped.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">Nenhum dado para o período selecionado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">
                    {groupBy === 'motorista' ? 'Motorista' : groupBy === 'veiculo' ? 'Veículo' : 'Data'}
                  </th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Viagens</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">KM</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Entregues</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Não entregues</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Taxa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {grouped.map(g => {
                  const taxa = g.entregues + g.nao > 0
                    ? ((g.entregues / (g.entregues + g.nao)) * 100).toFixed(0)
                    : '—'
                  return (
                    <tr key={g.key} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">{g.label}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{g.viagens}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{g.km.toLocaleString('pt-BR')} km</td>
                      <td className="px-4 py-3 text-right font-semibold text-green-600">{g.entregues}</td>
                      <td className="px-4 py-3 text-right text-red-500">{g.nao}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-medium ${Number(taxa) >= 90 ? 'text-green-600' : Number(taxa) >= 70 ? 'text-yellow-600' : 'text-red-500'}`}>
                          {taxa}{taxa !== '—' ? '%' : ''}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
      <div className="flex items-center gap-2 mb-1">{icon}<span className="text-xs font-medium text-gray-500">{label}</span></div>
      <p className="text-xl font-bold text-gray-800">{value}</p>
    </div>
  )
}
