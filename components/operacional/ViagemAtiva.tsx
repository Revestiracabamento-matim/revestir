'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { DeliveryItem, DeliveryStatus, Trip } from '@/lib/types'
import { generateId } from '@/lib/utils'
import { Plus, FlagOff, Package, MapPin, Truck, Clock, Camera, PenLine, CheckCircle, X, Image as ImageIcon } from 'lucide-react'
import FinalizarViagem from './FinalizarViagem'
import AssinaturaPad from './AssinaturaPad'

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
  const [assinaturaFor, setAssinaturaFor] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [viewPhoto, setViewPhoto] = useState<string | null>(null)
  const [viewSig, setViewSig] = useState<string | null>(null)

  const vehicle = vehicles.find(v => v.id === trip.vehicleId)
  const route = routes.find(r => r.id === trip.routeId)
  const entregues = trip.deliveries.filter(d => d.status === 'entregue').length
  const total = trip.deliveries.length

  function updateDelivery(id: string, patch: Partial<DeliveryItem>) {
    updateTrip({ ...trip, deliveries: trip.deliveries.map(d => d.id === id ? { ...d, ...patch } : d) })
  }

  function addEntrega(data: Omit<DeliveryItem, 'id'>) {
    updateTrip({ ...trip, deliveries: [...trip.deliveries, { ...data, id: generateId() }] })
  }

  function capturePhoto(deliveryId: string) {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.capture = 'environment'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => updateDelivery(deliveryId, { photo: reader.result as string })
      reader.readAsDataURL(file)
    }
    input.click()
  }

  if (showFinalizar) return <FinalizarViagem trip={trip} onCancel={() => setShowFinalizar(false)} />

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
            <div key={d.id} className="bg-white rounded-xl shadow-sm border border-gray-100">
              {/* Cabeçalho do card */}
              <button
                className="w-full text-left p-4"
                onClick={() => setExpandedId(expandedId === d.id ? null : d.id)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{d.client}</p>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <MapPin size={12} />
                      {d.address}
                    </p>
                    {d.nf && <p className="text-xs text-gray-400">NF: {d.nf}</p>}
                  </div>
                  <div className="flex flex-col items-end gap-1 ml-2">
                    <span className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_COLORS[d.status]}`}>
                      {STATUS_LABELS[d.status]}
                    </span>
                    <div className="flex gap-1">
                      {d.photo && <ImageIcon size={14} className="text-blue-500" />}
                      {d.signature && <PenLine size={14} className="text-purple-500" />}
                    </div>
                  </div>
                </div>
              </button>

              {/* Painel expandido */}
              {expandedId === d.id && (
                <div className="border-t border-gray-100 p-4 space-y-3">
                  {/* Status */}
                  <div className="flex gap-2">
                    {(['entregue', 'nao_entregue', 'reagendado'] as DeliveryStatus[]).map(s => (
                      <button
                        key={s}
                        onClick={() => updateDelivery(d.id, { status: s })}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-colors ${
                          d.status === s ? STATUS_COLORS[s] + ' font-bold' : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        {STATUS_LABELS[s]}
                      </button>
                    ))}
                  </div>

                  {/* Foto */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => capturePhoto(d.id)}
                      className="flex items-center gap-2 flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50 active:scale-95"
                    >
                      <Camera size={16} className="text-blue-500" />
                      {d.photo ? 'Trocar foto' : 'Tirar foto'}
                    </button>
                    <button
                      onClick={() => setAssinaturaFor(d.id)}
                      className="flex items-center gap-2 flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50 active:scale-95"
                    >
                      <PenLine size={16} className="text-purple-500" />
                      {d.signature ? 'Nova assinatura' : 'Coletar assinatura'}
                    </button>
                  </div>

                  {/* Miniaturas */}
                  {(d.photo || d.signature) && (
                    <div className="flex gap-3">
                      {d.photo && (
                        <button onClick={() => setViewPhoto(d.photo!)} className="relative">
                          <img src={d.photo} alt="Foto" className="w-20 h-20 object-cover rounded-lg border border-gray-200" />
                          <span className="absolute bottom-1 left-1 bg-black/50 text-white text-[10px] px-1 rounded">foto</span>
                        </button>
                      )}
                      {d.signature && (
                        <button onClick={() => setViewSig(d.signature!)} className="relative">
                          <img src={d.signature} alt="Assinatura" className="w-32 h-20 object-contain rounded-lg border border-gray-200 bg-white" />
                          <span className="absolute bottom-1 left-1 bg-black/50 text-white text-[10px] px-1 rounded">assinatura</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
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

      {/* Pad de assinatura */}
      {assinaturaFor && (
        <AssinaturaPad
          onSave={(sig) => { updateDelivery(assinaturaFor, { signature: sig }); setAssinaturaFor(null) }}
          onClose={() => setAssinaturaFor(null)}
        />
      )}

      {/* Lightbox foto */}
      {viewPhoto && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4" onClick={() => setViewPhoto(null)}>
          <button className="absolute top-4 right-4 text-white"><X size={28} /></button>
          <img src={viewPhoto} alt="Foto da entrega" className="max-w-full max-h-full rounded-xl" />
        </div>
      )}

      {/* Lightbox assinatura */}
      {viewSig && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4" onClick={() => setViewSig(null)}>
          <button className="absolute top-4 right-4 text-white"><X size={28} /></button>
          <img src={viewSig} alt="Assinatura" className="max-w-full max-h-64 bg-white rounded-xl p-4" />
        </div>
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
