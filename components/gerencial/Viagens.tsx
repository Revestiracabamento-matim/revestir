'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { Trip, DeliveryStatus } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import { Eye, X, Package, Truck, MapPin, Clock, Gauge } from 'lucide-react'

const STATUS_LABELS: Record<DeliveryStatus, string> = {
  entregue: 'Entregue', nao_entregue: 'Não entregue', reagendado: 'Reagendado', pendente: 'Pendente',
}
const STATUS_COLORS: Record<DeliveryStatus, string> = {
  entregue: 'bg-green-100 text-green-700',
  nao_entregue: 'bg-red-100 text-red-700',
  reagendado: 'bg-yellow-100 text-yellow-700',
  pendente: 'bg-gray-100 text-gray-600',
}

export default function Viagens() {
  const { trips, drivers, vehicles, routes } = useApp()
  const [selected, setSelected] = useState<Trip | null>(null)
  const [filterDriver, setFilterDriver] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  let filtered = [...trips]
  if (filterDriver) filtered = filtered.filter(t => t.driverId === filterDriver)
  if (filterDate) filtered = filtered.filter(t => t.date === filterDate)
  if (filterStatus) filtered = filtered.filter(t => t.status === filterStatus)

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Viagens</h1>
        <p className="text-gray-500 text-sm">Histórico de todas as viagens</p>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={filterDriver}
            onChange={e => setFilterDriver(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todos os motoristas</option>
            {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <input
            type="date"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todos os status</option>
            <option value="em_andamento">Em andamento</option>
            <option value="finalizada">Finalizada</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">Nenhuma viagem encontrada</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Data</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Motorista</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Veículo</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Entregas</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">KM</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(t => {
                  const driver = drivers.find(d => d.id === t.driverId)
                  const vehicle = vehicles.find(v => v.id === t.vehicleId)
                  const entregues = t.deliveries.filter(d => d.status === 'entregue').length
                  return (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{formatDate(t.date)}</td>
                      <td className="px-4 py-3 text-gray-700">{driver?.name ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500">{vehicle?.plate ?? '—'}</td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="font-medium text-green-600">{entregues}</span>
                        <span className="text-gray-400">/{t.deliveries.length}</span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-gray-500">{t.totalKm != null ? `${t.totalKm} km` : '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          t.status === 'finalizada' ? 'bg-green-100 text-green-700' :
                          t.status === 'em_andamento' ? 'bg-blue-100 text-blue-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {t.status === 'em_andamento' ? 'Em andamento' : t.status === 'finalizada' ? 'Finalizada' : 'Cancelada'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => setSelected(t)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700">
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal detalhe */}
      {selected && (
        <ViagemDetalhe trip={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}

function ViagemDetalhe({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const { drivers, vehicles, routes } = useApp()
  const driver = drivers.find(d => d.id === trip.driverId)
  const vehicle = vehicles.find(v => v.id === trip.vehicleId)
  const route = routes.find(r => r.id === trip.routeId)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800">Detalhe da Viagem</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <Info icon={<Clock size={14} />} label="Data" value={formatDate(trip.date)} />
            <Info icon={<Truck size={14} />} label="Veículo" value={`${vehicle?.plate} — ${vehicle?.model}`} />
            <Info icon={<Package size={14} />} label="Motorista" value={driver?.name ?? '—'} />
            {route && <Info icon={<MapPin size={14} />} label="Rota" value={route.name} />}
            <Info icon={<Gauge size={14} />} label="KM Inicial" value={trip.startKm.toLocaleString('pt-BR')} />
            {trip.endKm != null && <Info icon={<Gauge size={14} />} label="KM Final" value={trip.endKm.toLocaleString('pt-BR')} />}
            {trip.totalKm != null && <Info icon={<Gauge size={14} />} label="KM Rodados" value={`${trip.totalKm} km`} />}
            <Info icon={<Clock size={14} />} label="Horário" value={`${trip.startTime}${trip.endTime ? ` → ${trip.endTime}` : ''}`} />
            {trip.fuelCost != null && (
              <Info icon={<Package size={14} />} label="Combustível" value={`R$ ${trip.fuelCost.toFixed(2)}`} />
            )}
          </div>

          {trip.notes && (
            <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
              <span className="font-medium">Obs:</span> {trip.notes}
            </div>
          )}

          <div>
            <h4 className="font-semibold text-gray-700 mb-3">Entregas ({trip.deliveries.length})</h4>
            {trip.deliveries.length === 0 ? (
              <p className="text-gray-400 text-sm">Nenhuma entrega registrada</p>
            ) : (
              <div className="space-y-2">
                {trip.deliveries.map(d => (
                  <div key={d.id} className="bg-gray-50 rounded-lg p-3 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{d.client}</p>
                        <p className="text-xs text-gray-500">{d.address}</p>
                        {d.nf && <p className="text-xs text-gray-400">NF: {d.nf}</p>}
                        {d.notes && <p className="text-xs text-gray-400 italic">{d.notes}</p>}
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ml-2 shrink-0 font-medium ${STATUS_COLORS[d.status]}`}>
                        {STATUS_LABELS[d.status]}
                      </span>
                    </div>
                    {(d.photo || d.signature) && (
                      <div className="flex gap-3 pt-1">
                        {d.photo && (
                          <div>
                            <p className="text-[10px] text-gray-400 mb-1">Foto da entrega</p>
                            <img src={d.photo} alt="Foto" className="w-24 h-24 object-cover rounded-lg border border-gray-200" />
                          </div>
                        )}
                        {d.signature && (
                          <div>
                            <p className="text-[10px] text-gray-400 mb-1">Assinatura do cliente</p>
                            <img src={d.signature} alt="Assinatura" className="h-24 w-40 object-contain bg-white rounded-lg border border-gray-200 p-1" />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-gray-400 text-xs mb-0.5">{icon}{label}</div>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  )
}
