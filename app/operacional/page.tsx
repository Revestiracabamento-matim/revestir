'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/contexts/AppContext'
import Layout from '@/components/Layout'
import OperacionalHome from '@/components/operacional/OperacionalHome'

export default function OperacionalPage() {
  const { currentUser } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (currentUser === null) router.replace('/')
  }, [currentUser, router])

  if (!currentUser) return null

  return (
    <Layout title="Painel do Motorista" subtitle="Lançamento de Entregas">
      <OperacionalHome />
    </Layout>
  )
}
