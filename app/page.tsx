'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/contexts/AppContext'
import LoginPage from '@/components/LoginPage'

export default function Home() {
  const { currentUser } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (currentUser) {
      router.replace(currentUser.role === 'gerente' ? '/gerencial' : '/operacional')
    }
  }, [currentUser, router])

  return <LoginPage />
}
