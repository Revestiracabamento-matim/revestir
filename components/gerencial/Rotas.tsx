'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { Route } from '@/lib/types'
import { generateId } from '@/lib/utils'
import { Plus, Edit2, X, Check, MapPin } from 'lucide-react'

export default function Rotas() {
  const { routes, setRoutes } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Route | null>(null)

  function save(data: Omit<Route, 'id'>) {
    if (editing) {
      setRoutes(routes.map(r => r.id === editing.id ? { ...data, id: editing.id } : r))
      setEditing(null)
    } else {
      setRoutes([...routes, { ...data, id: generateId() }])
      setShowForm(false)
    }
  }

  function toggleActive(r: Route) {
    setRoutes(routes.map(x => x.id === r.id ? { ...x, active: !x.active } : x))
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Rotas</h1>
          <p className="text-gray-500 text-sm">Cadastro de rotas de entrega</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null) }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700"
        >
          <Plus size={18} /> Nova Rota
        </button>
      </div>

      {(showForm || editing) && (
        <RouteForm initial={editing ?? undefined} onSave={save} onCancel={() => { setShowForm(false); setEditing(null) }} />
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {routes.length === 0 ? (
          <div className="p-12 text-center">
            <MapPin className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">Nenhuma rota cadastrada</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Nome</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Origem</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Destino</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">KM Est.</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {routes.map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{r.name}</td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{r.origin}</td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{r.destination}</td>
                  <td className="px-4 py-3 text-gray-700">{r.estimatedKm} km</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(r)}
                      className={`text-xs px-2 py-1 rounded-full font-medium ${r.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {r.active ? 'Ativa' : 'Inativa'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setEditing(r)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                      <Edit2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function RouteForm({ initial, onSave, onCancel }: {
  initial?: Route
  onSave: (data: Omit<Route, 'id'>) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [origin, setOrigin] = useState(initial?.origin ?? '')
  const [destination, setDestination] = useState(initial?.destination ?? '')
  const [estimatedKm, setEstimatedKm] = useState(String(initial?.estimatedKm ?? ''))
  const [active] = useState(initial?.active ?? true)
  const [error, setError] = useState('')

  function handleSave() {
    if (!name.trim()) return setError('Nome obrigatório')
    if (!origin.trim()) return setError('Origem obrigatória')
    if (!destination.trim()) return setError('Destino obrigatório')
    onSave({ name: name.trim(), origin: origin.trim(), destination: destination.trim(), estimatedKm: Number(estimatedKm) || 0, active })
  }

  return (
    <div className="bg-white rounded-xl border border-blue-200 shadow-sm p-5 space-y-4">
      <h3 className="font-semibold text-gray-800">{initial ? 'Editar Rota' : 'Nova Rota'}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Rota *</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Rota Centro" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Origem *</label>
          <input value={origin} onChange={e => setOrigin(e.target.value)} placeholder="Ex: Depósito" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Destino *</label>
          <input value={destination} onChange={e => setDestination(e.target.value)} placeholder="Ex: Centro" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">KM Estimado</label>
          <input type="number" value={estimatedKm} onChange={e => setEstimatedKm(e.target.value)} placeholder="30" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-2">
        <button onClick={handleSave} className="flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          <Check size={15} /> Salvar
        </button>
        <button onClick={onCancel} className="flex items-center gap-1 border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50">
          <X size={15} /> Cancelar
        </button>
      </div>
    </div>
  )
}
