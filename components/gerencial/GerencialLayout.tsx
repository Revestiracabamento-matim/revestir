'use client'
import { useState } from 'react'
import { useApp } from '@/contexts/AppContext'
import { useRouter } from 'next/navigation'
import {
  LayoutDashboard, Truck, Users, MapPin, FileText, LogOut, Menu, X, Package
} from 'lucide-react'
import Dashboard from './Dashboard'
import Viagens from './Viagens'
import Motoristas from './Motoristas'
import Veiculos from './Veiculos'
import Rotas from './Rotas'
import Relatorios from './Relatorios'

type Tab = 'dashboard' | 'viagens' | 'motoristas' | 'veiculos' | 'rotas' | 'relatorios'

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { id: 'viagens', label: 'Viagens', icon: <Package size={18} /> },
  { id: 'motoristas', label: 'Motoristas', icon: <Users size={18} /> },
  { id: 'veiculos', label: 'Veículos', icon: <Truck size={18} /> },
  { id: 'rotas', label: 'Rotas', icon: <MapPin size={18} /> },
  { id: 'relatorios', label: 'Relatórios', icon: <FileText size={18} /> },
]

export default function GerencialLayout() {
  const { currentUser, logout } = useApp()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('dashboard')
  const [mobileMenu, setMobileMenu] = useState(false)

  function handleLogout() {
    logout()
    router.replace('/')
  }

  function navigate(t: Tab) {
    setTab(t)
    setMobileMenu(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex flex-col w-60 bg-blue-900 text-white min-h-screen">
        <div className="p-5 border-b border-blue-800">
          <div className="flex items-center gap-2 mb-1">
            <Truck size={22} />
            <span className="font-bold text-lg">Logística</span>
          </div>
          <p className="text-blue-300 text-xs">Painel Gerencial</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => navigate(t.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-blue-800">
          <div className="px-3 py-2 mb-1">
            <p className="text-sm font-medium">{currentUser?.name}</p>
            <p className="text-blue-300 text-xs capitalize">{currentUser?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-blue-800 hover:text-white transition-colors"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-blue-900 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Truck size={20} />
          <span className="font-bold">Logística</span>
        </div>
        <button onClick={() => setMobileMenu(v => !v)}>
          {mobileMenu ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu overlay */}
      {mobileMenu && (
        <div className="md:hidden fixed inset-0 z-30 bg-black/50" onClick={() => setMobileMenu(false)}>
          <div className="absolute top-14 left-0 bottom-0 w-64 bg-blue-900 text-white p-3 space-y-1" onClick={e => e.stopPropagation()}>
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => navigate(t.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  tab === t.id ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-800'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-blue-800 mt-4"
            >
              <LogOut size={18} />
              Sair
            </button>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 md:ml-0 pt-14 md:pt-0 overflow-auto">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'viagens' && <Viagens />}
        {tab === 'motoristas' && <Motoristas />}
        {tab === 'veiculos' && <Veiculos />}
        {tab === 'rotas' && <Rotas />}
        {tab === 'relatorios' && <Relatorios />}
      </main>
    </div>
  )
}
