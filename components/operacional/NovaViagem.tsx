'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { Trip } from '@/lib/types'
import { generateId, today, nowTime } from '@/lib/utils'
import { ArrowLeft, Play } from 'lucide-react'

interface Props {
  onClose: () => void
}

export default function NovaViagem({ onClose }: Props) {
  const { vehicles, drivers, routes, addTrip, currentUser } = useApp()

  const defaultDriver = drivers.find(d => d.name === currentUser?.name)

  const [driverId, setDriverId] = useState(defaultDriver?.id ?? '')
  const [vehicleId, setVehicleId] = useState(vehicles.find(v => v.active)?.id ?? '')
  const [routeId, setRouteId] = useState('')
  const [startKm, setStartKm] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const activeVehicles = vehicles.filter(v => v.active)
  const activeDrivers = drivers.filter(d => d.active)
  const activeRoutes = routes.filter(r => r.active)

  function handleStart() {
    if (!driverId) return setError('Selecione o motorista')
    if (!vehicleId) return setError('Selecione o veículo')
    if (!startKm || isNaN(Number(startKm))) return setError('Informe o km inicial')

    const trip: Trip = {
      id: generateId(),
      date: today(),
      driverId,
      vehicleId,
      routeId: routeId || undefined,
      startKm: Number(startKm),
      startTime: nowTime(),
      status: 'em_andamento',
      deliveries: [],
      notes: notes || undefined,
    }

    addTrip(trip)
    onClose()
  }

  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold text-gray-800">Nova Viagem</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Motorista</label>
          <select
            value={driverId}
            onChange={e => setDriverId(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Selecione...</option>
            {activeDrivers.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Veículo</label>
          <select
            value={vehicleId}
            onChange={e => setVehicleId(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Selecione...</option>
            {activeVehicles.map(v => (
              <option key={v.id} value={v.id}>{v.plate} — {v.model}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Rota (opcional)</label>
          <select
            value={routeId}
            onChange={e => setRouteId(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Sem rota definida</option>
            {activeRoutes.map(r => (
              <option key={r.id} value={r.id}>{r.name} ({r.estimatedKm} km)</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">KM Inicial (hodômetro)</label>
          <input
            type="number"
            value={startKm}
            onChange={e => setStartKm(e.target.value)}
            placeholder="Ex: 45230"
            className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Observações (opcional)</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Alguma observação antes de sair..."
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}
      </div>

      <button
        onClick={handleStart}
        className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 shadow-md hover:bg-green-700 transition-colors active:scale-95"
      >
        <Play size={22} />
        Iniciar Viagem
      </button>
    </div>
  )
}
