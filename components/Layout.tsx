'use client'
import { useApp } from '@/contexts/AppContext'
import { useRouter } from 'next/navigation'
import { LogOut, Truck, LayoutDashboard } from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
  title: string
  subtitle?: string
}

export default function Layout({ children, title, subtitle }: LayoutProps) {
  const { currentUser, logout } = useApp()
  const router = useRouter()

  function handleLogout() {
    logout()
    router.replace('/')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-blue-700 text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <Truck size={22} />
          <div>
            <h1 className="font-bold text-base leading-tight">{title}</h1>
            {subtitle && <p className="text-blue-200 text-xs">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {currentUser?.role === 'gerente' && (
            <button
              onClick={() => router.push('/gerencial')}
              className="flex items-center gap-1 text-blue-200 hover:text-white text-sm"
            >
              <LayoutDashboard size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          )}
          <div className="text-right mr-2">
            <p className="text-sm font-medium leading-tight">{currentUser?.name}</p>
            <p className="text-blue-200 text-xs capitalize">{currentUser?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-blue-600 transition-colors"
            title="Sair"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <main className="flex-1 max-w-2xl mx-auto w-full">
        {children}
      </main>
    </div>
  )
}
