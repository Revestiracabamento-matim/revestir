'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { Trip } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import { Plus, Clock, CheckCircle, Truck } from 'lucide-react'
import NovaViagem from './NovaViagem'
import ViagemAtiva from './ViagemAtiva'
import HistoricoViagens from './HistoricoViagens'

export default function OperacionalHome() {
  const { trips, currentUser, drivers } = useApp()
  const [showNova, setShowNova] = useState(false)

  const driver = drivers.find(d => d.name === currentUser?.name)
  const minhasViagens = trips.filter(t => t.driverId === (driver?.id ?? currentUser?.id))
  const ativa = minhasViagens.find(t => t.status === 'em_andamento')
  const historico = minhasViagens.filter(t => t.status !== 'em_andamento').slice(0, 10)

  const totalEntregasHoje = minhasViagens
    .filter(t => t.date === new Date().toISOString().split('T')[0] && t.status === 'finalizada')
    .reduce((acc, t) => acc + t.deliveries.filter(d => d.status === 'entregue').length, 0)

  const totalKmHoje = minhasViagens
    .filter(t => t.date === new Date().toISOString().split('T')[0] && t.status === 'finalizada' && t.totalKm)
    .reduce((acc, t) => acc + (t.totalKm ?? 0), 0)

  if (showNova) return <NovaViagem onClose={() => setShowNova(false)} />
  if (ativa) return <ViagemAtiva trip={ativa} />

  return (
    <div className="p-4 space-y-5">
      {/* Cards de resumo do dia */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-green-600 mb-1">
            <CheckCircle size={18} />
            <span className="text-sm font-medium">Entregas Hoje</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{totalEntregasHoje}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-blue-600 mb-1">
            <Truck size={18} />
            <span className="text-sm font-medium">KM Hoje</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{totalKmHoje}</p>
        </div>
      </div>

      {/* Botão nova viagem */}
      <button
        onClick={() => setShowNova(true)}
        className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 shadow-md hover:bg-blue-700 transition-colors active:scale-95"
      >
        <Plus size={24} />
        Iniciar Nova Viagem
      </button>

      {/* Histórico */}
      {historico.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Clock size={16} />
            Últimas Viagens
          </h2>
          <HistoricoViagens viagens={historico} />
        </div>
      )}

      {historico.length === 0 && minhasViagens.length === 0 && (
        <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-gray-100">
          <Truck className="mx-auto text-gray-300 mb-3" size={48} />
          <p className="text-gray-500">Nenhuma viagem registrada ainda.</p>
          <p className="text-gray-400 text-sm mt-1">Clique em "Iniciar Nova Viagem" para começar.</p>
        </div>
      )}
    </div>
  )
}
