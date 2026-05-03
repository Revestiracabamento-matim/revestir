'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { Trip } from '@/lib/types'
import { nowTime } from '@/lib/utils'
import { ArrowLeft, Flag, AlertTriangle } from 'lucide-react'

interface Props {
  trip: Trip
  onCancel: () => void
}

export default function FinalizarViagem({ trip, onCancel }: Props) {
  const { updateTrip } = useApp()
  const [endKm, setEndKm] = useState('')
  const [fuelCost, setFuelCost] = useState('')
  const [notes, setNotes] = useState(trip.notes ?? '')
  const [error, setError] = useState('')

  const pendentes = trip.deliveries.filter(d => d.status === 'pendente').length

  function handleFinalizar() {
    const end = Number(endKm)
    if (!endKm || isNaN(end)) return setError('Informe o km final')
    if (end < trip.startKm) return setError('KM final não pode ser menor que o inicial')

    const updated: Trip = {
      ...trip,
      endKm: end,
      totalKm: end - trip.startKm,
      endTime: nowTime(),
      status: 'finalizada',
      fuelCost: fuelCost ? Number(fuelCost) : undefined,
      notes: notes || undefined,
    }
    updateTrip(updated)
  }

  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={onCancel} className="p-2 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold text-gray-800">Finalizar Viagem</h2>
      </div>

      {pendentes > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="text-yellow-600 shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-medium text-yellow-800">Atenção: {pendentes} entrega(s) pendente(s)</p>
            <p className="text-sm text-yellow-600 mt-0.5">Você ainda tem entregas sem status definido. Deseja finalizar mesmo assim?</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 mb-4">
          <div>
            <span className="block text-xs text-gray-400">KM inicial</span>
            <span className="font-semibold text-gray-800">{trip.startKm.toLocaleString('pt-BR')}</span>
          </div>
          <div>
            <span className="block text-xs text-gray-400">Saída</span>
            <span className="font-semibold text-gray-800">{trip.startTime}</span>
          </div>
          <div>
            <span className="block text-xs text-gray-400">Total de entregas</span>
            <span className="font-semibold text-gray-800">{trip.deliveries.length}</span>
          </div>
          <div>
            <span className="block text-xs text-gray-400">Entregues</span>
            <span className="font-semibold text-green-600">
              {trip.deliveries.filter(d => d.status === 'entregue').length}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">KM Final (hodômetro) *</label>
          <input
            type="number"
            value={endKm}
            onChange={e => setEndKm(e.target.value)}
            placeholder={`Maior que ${trip.startKm.toLocaleString('pt-BR')}`}
            className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
            autoFocus
          />
          {endKm && Number(endKm) >= trip.startKm && (
            <p className="text-sm text-blue-600 mt-1">
              KM rodados: <strong>{(Number(endKm) - trip.startKm).toLocaleString('pt-BR')} km</strong>
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Custo de Combustível (opcional)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">R$</span>
            <input
              type="number"
              value={fuelCost}
              onChange={e => setFuelCost(e.target.value)}
              placeholder="0,00"
              className="w-full pl-10 pr-4 border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Observações (opcional)</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Ocorrências, problemas, etc."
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
        onClick={handleFinalizar}
        className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 shadow-md hover:bg-green-700 transition-colors active:scale-95"
      >
        <Flag size={22} />
        Confirmar Finalização
      </button>
    </div>
  )
}
