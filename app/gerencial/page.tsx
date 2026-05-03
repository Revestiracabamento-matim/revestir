'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/contexts/AppContext'
import GerencialLayout from '@/components/gerencial/GerencialLayout'

export default function GerencialPage() {
  const { currentUser } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (currentUser === null) router.replace('/')
    else if (currentUser.role !== 'gerente') router.replace('/operacional')
  }, [currentUser, router])

  if (!currentUser || currentUser.role !== 'gerente') return null

  return <GerencialLayout />
}
