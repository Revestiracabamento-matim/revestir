'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { Vehicle } from '@/lib/types'
import { generateId } from '@/lib/utils'
import { Plus, Edit2, X, Check, Truck } from 'lucide-react'

export default function Veiculos() {
  const { vehicles, setVehicles } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Vehicle | null>(null)

  function save(data: Omit<Vehicle, 'id'>) {
    if (editing) {
      setVehicles(vehicles.map(v => v.id === editing.id ? { ...data, id: editing.id } : v))
      setEditing(null)
    } else {
      setVehicles([...vehicles, { ...data, id: generateId() }])
      setShowForm(false)
    }
  }

  function toggleActive(v: Vehicle) {
    setVehicles(vehicles.map(x => x.id === v.id ? { ...x, active: !x.active } : x))
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Veículos</h1>
          <p className="text-gray-500 text-sm">Cadastro da frota</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null) }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700"
        >
          <Plus size={18} /> Novo Veículo
        </button>
      </div>

      {(showForm || editing) && (
        <VehicleForm initial={editing ?? undefined} onSave={save} onCancel={() => { setShowForm(false); setEditing(null) }} />
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {vehicles.length === 0 ? (
          <div className="p-12 text-center">
            <Truck className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">Nenhum veículo cadastrado</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Placa</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Modelo</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Ano</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {vehicles.map(v => (
                <tr key={v.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono font-medium text-gray-800">{v.plate}</td>
                  <td className="px-4 py-3 text-gray-700">{v.model}</td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{v.year}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(v)}
                      className={`text-xs px-2 py-1 rounded-full font-medium ${v.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {v.active ? 'Ativo' : 'Inativo'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setEditing(v)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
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

function VehicleForm({ initial, onSave, onCancel }: {
  initial?: Vehicle
  onSave: (data: Omit<Vehicle, 'id'>) => void
  onCancel: () => void
}) {
  const [plate, setPlate] = useState(initial?.plate ?? '')
  const [model, setModel] = useState(initial?.model ?? '')
  const [year, setYear] = useState(String(initial?.year ?? new Date().getFullYear()))
  const [active] = useState(initial?.active ?? true)
  const [error, setError] = useState('')

  function handleSave() {
    if (!plate.trim()) return setError('Placa obrigatória')
    if (!model.trim()) return setError('Modelo obrigatório')
    onSave({ plate: plate.trim().toUpperCase(), model: model.trim(), year: Number(year), active })
  }

  return (
    <div className="bg-white rounded-xl border border-blue-200 shadow-sm p-5 space-y-4">
      <h3 className="font-semibold text-gray-800">{initial ? 'Editar Veículo' : 'Novo Veículo'}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Placa *</label>
          <input value={plate} onChange={e => setPlate(e.target.value)} placeholder="ABC-1234" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Modelo *</label>
          <input value={model} onChange={e => setModel(e.target.value)} placeholder="Fiorino, Sprinter..." className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ano</label>
          <input type="number" value={year} onChange={e => setYear(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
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
