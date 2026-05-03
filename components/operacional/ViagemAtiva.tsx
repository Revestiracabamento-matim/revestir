'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { DeliveryItem, DeliveryStatus, Trip } from '@/lib/types'
import { generateId, nowTime } from '@/lib/utils'
import { Plus, CheckCircle, XCircle, Clock, FlagOff, Package, MapPin, Truck } from 'lucide-react'
import FinalizarViagem from './FinalizarViagem'

interface Props {
  trip: Trip
}

const STATUS_LABELS: Record<DeliveryStatus, string> = {
  entregue: 'Entregue',
  nao_entregue: 'Não entregue',
  reagendado: 'Reagendado',
  pendente: 'Pendente',
}

const STATUS_COLORS: Record<DeliveryStatus, string> = {
  entregue: 'bg-green-100 text-green-700 border-green-200',
  nao_entregue: 'bg-red-100 text-red-700 border-red-200',
  reagendado: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  pendente: 'bg-gray-100 text-gray-600 border-gray-200',
}

export default function ViagemAtiva({ trip }: Props) {
  const { updateTrip, vehicles, routes } = useApp()
  const [showFinalizar, setShowFinalizar] = useState(false)
  const [showAddEntrega, setShowAddEntrega] = useState(false)

  const vehicle = vehicles.find(v => v.id === trip.vehicleId)
  const route = routes.find(r => r.id === trip.routeId)
  const entregues = trip.deliveries.filter(d => d.status === 'entregue').length
  const total = trip.deliveries.length

  function addEntrega(data: Omit<DeliveryItem, 'id'>) {
    const updated: Trip = {
      ...trip,
      deliveries: [...trip.deliveries, { ...data, id: generateId() }],
    }
    updateTrip(updated)
  }

  function updateEntregaStatus(id: string, status: DeliveryStatus) {
    const updated: Trip = {
      ...trip,
      deliveries: trip.deliveries.map(d => d.id === id ? { ...d, status } : d),
    }
    updateTrip(updated)
  }

  if (showFinalizar) {
    return <FinalizarViagem trip={trip} onCancel={() => setShowFinalizar(false)} />
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header da viagem */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
        <div className="flex items-center gap-2 text-green-700 font-bold mb-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Viagem em andamento
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Truck size={14} />
            <span>{vehicle?.plate} — {vehicle?.model}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={14} />
            <span>Início: {trip.startTime}</span>
          </div>
          {route && (
            <div className="flex items-center gap-1 col-span-2">
              <MapPin size={14} />
              <span>{route.name}: {route.origin} → {route.destination}</span>
            </div>
          )}
          <div className="col-span-2 text-xs text-gray-500">KM inicial: {trip.startKm.toLocaleString('pt-BR')}</div>
        </div>
      </div>

      {/* Progresso */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Progresso de Entregas</span>
          <span className="font-bold text-gray-800">{entregues}/{total}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-green-500 h-3 rounded-full transition-all"
            style={{ width: total > 0 ? `${(entregues / total) * 100}%` : '0%' }}
          />
        </div>
      </div>

      {/* Lista de entregas */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-700 flex items-center gap-2">
            <Package size={16} />
            Entregas ({total})
          </h2>
          <button
            onClick={() => setShowAddEntrega(true)}
            className="flex items-center gap-1 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 active:scale-95"
          >
            <Plus size={16} />
            Adicionar
          </button>
        </div>

        {trip.deliveries.length === 0 && (
          <div className="bg-white rounded-xl p-6 text-center border border-gray-100 shadow-sm">
            <Package className="mx-auto text-gray-300 mb-2" size={40} />
            <p className="text-gray-500 text-sm">Nenhuma entrega adicionada</p>
          </div>
        )}

        <div className="space-y-2">
          {trip.deliveries.map(d => (
            <div key={d.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{d.client}</p>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin size={12} />
                    {d.address}
                  </p>
                  {d.nf && <p className="text-xs text-gray-400">NF: {d.nf}</p>}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full border font-medium ml-2 ${STATUS_COLORS[d.status]}`}>
                  {STATUS_LABELS[d.status]}
                </span>
              </div>
              <div className="flex gap-2 mt-2">
                {(['entregue', 'nao_entregue', 'reagendado'] as DeliveryStatus[]).map(s => (
                  <button
                    key={s}
                    onClick={() => updateEntregaStatus(d.id, s)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      d.status === s
                        ? STATUS_COLORS[s] + ' font-bold'
                        : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Botão finalizar */}
      <button
        onClick={() => setShowFinalizar(true)}
        className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 shadow-md hover:bg-orange-600 transition-colors active:scale-95"
      >
        <FlagOff size={22} />
        Finalizar Viagem
      </button>

      {/* Modal adicionar entrega */}
      {showAddEntrega && (
        <AddEntregaModal
          onAdd={(data) => { addEntrega(data); setShowAddEntrega(false) }}
          onClose={() => setShowAddEntrega(false)}
        />
      )}
    </div>
  )
}

function AddEntregaModal({ onAdd, onClose }: {
  onAdd: (data: Omit<DeliveryItem, 'id'>) => void
  onClose: () => void
}) {
  const [client, setClient] = useState('')
  const [address, setAddress] = useState('')
  const [nf, setNf] = useState('')
  const [error, setError] = useState('')

  function handleAdd() {
    if (!client.trim()) return setError('Informe o nome do cliente')
    if (!address.trim()) return setError('Informe o endereço')
    onAdd({ client: client.trim(), address: address.trim(), nf: nf.trim() || undefined, status: 'pendente' })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end z-50">
      <div className="bg-white rounded-t-2xl w-full p-5 space-y-4">
        <h3 className="font-bold text-lg text-gray-800">Adicionar Entrega</h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Cliente *</label>
          <input
            type="text"
            value={client}
            onChange={e => setClient(e.target.value)}
            placeholder="Nome do cliente"
            className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Endereço *</label>
          <input
            type="text"
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="Rua, número, bairro"
            className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nota Fiscal (opcional)</label>
          <input
            type="text"
            value={nf}
            onChange={e => setNf(e.target.value)}
            placeholder="Número da NF"
            className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-gray-300 rounded-xl font-medium text-gray-600 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleAdd}
            className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700"
          >
            Adicionar
          </button>
        </div>
      </div>
    </div>
  )
}
