'use client'
import { Trip } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import { useApp } from '@/contexts/AppContext'
import { CheckCircle, XCircle, Package, Gauge } from 'lucide-react'

interface Props {
  viagens: Trip[]
}

export default function HistoricoViagens({ viagens }: Props) {
  const { vehicles, routes } = useApp()

  return (
    <div className="space-y-2">
      {viagens.map(t => {
        const vehicle = vehicles.find(v => v.id === t.vehicleId)
        const route = routes.find(r => r.id === t.routeId)
        const entregues = t.deliveries.filter(d => d.status === 'entregue').length
        const total = t.deliveries.length

        return (
          <div key={t.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-semibold text-gray-800">{formatDate(t.date)}</p>
                <p className="text-sm text-gray-500">
                  {vehicle?.plate} — {vehicle?.model}
                  {route ? ` · ${route.name}` : ''}
                </p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                t.status === 'finalizada' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {t.status === 'finalizada' ? 'Finalizada' : 'Cancelada'}
              </span>
            </div>
            <div className="flex gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Package size={13} />
                {entregues}/{total} entregues
              </span>
              {t.totalKm != null && (
                <span className="flex items-center gap-1">
                  <Gauge size={13} />
                  {t.totalKm.toLocaleString('pt-BR')} km
                </span>
              )}
              <span>{t.startTime}{t.endTime ? ` → ${t.endTime}` : ''}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
