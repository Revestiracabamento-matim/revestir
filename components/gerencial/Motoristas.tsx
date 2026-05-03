'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { Driver } from '@/lib/types'
import { generateId } from '@/lib/utils'
import { Plus, Edit2, X, Check, Users } from 'lucide-react'

export default function Motoristas() {
  const { drivers, setDrivers } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Driver | null>(null)

  function save(data: Omit<Driver, 'id'>) {
    if (editing) {
      setDrivers(drivers.map(d => d.id === editing.id ? { ...data, id: editing.id } : d))
      setEditing(null)
    } else {
      setDrivers([...drivers, { ...data, id: generateId() }])
      setShowForm(false)
    }
  }

  function toggleActive(d: Driver) {
    setDrivers(drivers.map(x => x.id === d.id ? { ...x, active: !x.active } : x))
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Motoristas</h1>
          <p className="text-gray-500 text-sm">Cadastro de motoristas</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null) }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={18} />
          Novo Motorista
        </button>
      </div>

      {(showForm || editing) && (
        <DriverForm
          initial={editing ?? undefined}
          onSave={save}
          onCancel={() => { setShowForm(false); setEditing(null) }}
        />
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {drivers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">Nenhum motorista cadastrado</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Nome</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">CPF</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">Telefone</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {drivers.map(d => (
                <tr key={d.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{d.name}</td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{d.cpf}</td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{d.phone}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(d)}
                      className={`text-xs px-2 py-1 rounded-full font-medium ${d.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {d.active ? 'Ativo' : 'Inativo'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setEditing(d)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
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

function DriverForm({ initial, onSave, onCancel }: {
  initial?: Driver
  onSave: (data: Omit<Driver, 'id'>) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [cpf, setCpf] = useState(initial?.cpf ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [active] = useState(initial?.active ?? true)
  const [error, setError] = useState('')

  function handleSave() {
    if (!name.trim()) return setError('Nome obrigatório')
    onSave({ name: name.trim(), cpf, phone, active })
  }

  return (
    <div className="bg-white rounded-xl border border-blue-200 shadow-sm p-5 space-y-4">
      <h3 className="font-semibold text-gray-800">{initial ? 'Editar Motorista' : 'Novo Motorista'}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
          <input value={name} onChange={e => setName(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
          <input value={cpf} onChange={e => setCpf(e.target.value)} placeholder="000.000.000-00" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="(11) 99999-9999" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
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
