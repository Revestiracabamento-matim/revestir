'use client'
import { useApp } from '@/contexts/AppContext'
import { today, formatDate } from '@/lib/utils'
import { Truck, Package, CheckCircle, Gauge, TrendingUp, AlertCircle, Users, MapPin } from 'lucide-react'

export default function Dashboard() {
  const { trips, drivers, vehicles, routes } = useApp()

  const todayStr = today()
  const finalizadas = trips.filter(t => t.status === 'finalizada')
  const emAndamento = trips.filter(t => t.status === 'em_andamento')
  const hoje = finalizadas.filter(t => t.date === todayStr)

  const totalEntregasHoje = hoje.reduce((acc, t) => acc + t.deliveries.filter(d => d.status === 'entregue').length, 0)
  const totalKmHoje = hoje.reduce((acc, t) => acc + (t.totalKm ?? 0), 0)
  const totalViagensHoje = hoje.length
  const totalEntregasTotal = finalizadas.reduce((acc, t) => acc + t.deliveries.filter(d => d.status === 'entregue').length, 0)
  const totalKmTotal = finalizadas.reduce((acc, t) => acc + (t.totalKm ?? 0), 0)

  const naoEntregues = hoje.reduce((acc, t) => acc + t.deliveries.filter(d => d.status === 'nao_entregue').length, 0)

  // Últimas 7 viagens finalizadas
  const recentes = finalizadas.slice(0, 5)

  // Top motoristas (total de entregas)
  const porMotorista = drivers.map(d => {
    const viagens = finalizadas.filter(t => t.driverId === d.id)
    const entregas = viagens.reduce((acc, t) => acc + t.deliveries.filter(e => e.status === 'entregue').length, 0)
    const km = viagens.reduce((acc, t) => acc + (t.totalKm ?? 0), 0)
    return { driver: d, viagens: viagens.length, entregas, km }
  }).sort((a, b) => b.entregas - a.entregas)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm">{formatDate(todayStr)} — Visão geral da operação</p>
      </div>

      {/* KPIs do dia */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Hoje</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            icon={<Truck className="text-blue-600" size={22} />}
            label="Viagens"
            value={totalViagensHoje}
            bg="bg-blue-50"
          />
          <KpiCard
            icon={<CheckCircle className="text-green-600" size={22} />}
            label="Entregues"
            value={totalEntregasHoje}
            bg="bg-green-50"
          />
          <KpiCard
            icon={<Gauge className="text-purple-600" size={22} />}
            label="KM Rodados"
            value={`${totalKmHoje.toLocaleString('pt-BR')} km`}
            bg="bg-purple-50"
          />
          <KpiCard
            icon={<AlertCircle className="text-red-500" size={22} />}
            label="Não entregues"
            value={naoEntregues}
            bg="bg-red-50"
          />
        </div>
      </div>

      {/* Viagens em andamento */}
      {emAndamento.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <h2 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Viagens em Andamento ({emAndamento.length})
          </h2>
          <div className="space-y-2">
            {emAndamento.map(t => {
              const driver = drivers.find(d => d.id === t.driverId)
              const vehicle = vehicles.find(v => v.id === t.vehicleId)
              return (
                <div key={t.id} className="bg-white rounded-lg p-3 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-800">{driver?.name ?? '—'}</p>
                    <p className="text-sm text-gray-500">{vehicle?.plate} · Saída: {t.startTime}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold text-blue-600">{t.deliveries.length} entregas</p>
                    <p className="text-gray-400">{t.deliveries.filter(d => d.status === 'entregue').length} entregues</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Totais gerais */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Acumulado Geral</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard icon={<Truck className="text-gray-600" size={22} />} label="Total Viagens" value={finalizadas.length} bg="bg-gray-100" />
          <KpiCard icon={<Package className="text-gray-600" size={22} />} label="Total Entregas" value={totalEntregasTotal} bg="bg-gray-100" />
          <KpiCard icon={<TrendingUp className="text-gray-600" size={22} />} label="KM Total" value={`${totalKmTotal.toLocaleString('pt-BR')} km`} bg="bg-gray-100" />
          <KpiCard icon={<Users className="text-gray-600" size={22} />} label="Motoristas Ativos" value={drivers.filter(d => d.active).length} bg="bg-gray-100" />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Motoristas */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Users size={18} className="text-blue-600" />
            Ranking de Motoristas
          </h2>
          {porMotorista.length === 0 && <p className="text-gray-400 text-sm">Nenhum dado disponível</p>}
          <div className="space-y-3">
            {porMotorista.map((item, i) => (
              <div key={item.driver.id} className="flex items-center gap-3">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                  i === 0 ? 'bg-yellow-100 text-yellow-700' :
                  i === 1 ? 'bg-gray-100 text-gray-600' :
                  i === 2 ? 'bg-orange-100 text-orange-600' : 'bg-gray-50 text-gray-400'
                }`}>{i + 1}</span>
                <div className="flex-1">
                  <p className="font-medium text-gray-800 text-sm">{item.driver.name}</p>
                  <p className="text-xs text-gray-400">{item.viagens} viagens · {item.km.toLocaleString('pt-BR')} km</p>
                </div>
                <span className="font-bold text-green-600">{item.entregas}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Últimas viagens */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Package size={18} className="text-blue-600" />
            Últimas Viagens
          </h2>
          {recentes.length === 0 && <p className="text-gray-400 text-sm">Nenhuma viagem finalizada</p>}
          <div className="space-y-3">
            {recentes.map(t => {
              const driver = drivers.find(d => d.id === t.driverId)
              const vehicle = vehicles.find(v => v.id === t.vehicleId)
              const entregues = t.deliveries.filter(d => d.status === 'entregue').length
              return (
                <div key={t.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{driver?.name ?? '—'}</p>
                    <p className="text-xs text-gray-400">{formatDate(t.date)} · {vehicle?.plate}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-600">{entregues} entregues</p>
                    {t.totalKm != null && <p className="text-xs text-gray-400">{t.totalKm} km</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function KpiCard({ icon, label, value, bg }: {
  icon: React.ReactNode
  label: string
  value: string | number
  bg: string
}) {
  return (
    <div className={`${bg} rounded-xl p-4 border border-white shadow-sm`}>
      <div className="flex items-center gap-2 mb-2">{icon}<span className="text-sm font-medium text-gray-600">{label}</span></div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  )
}
