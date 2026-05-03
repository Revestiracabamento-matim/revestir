export type UserRole = 'operador' | 'gerente'

export interface User {
  id: string
  name: string
  username: string
  password: string
  role: UserRole
}

export interface Vehicle {
  id: string
  plate: string
  model: string
  year: number
  active: boolean
}

export interface Driver {
  id: string
  name: string
  cpf: string
  phone: string
  active: boolean
}

export interface Route {
  id: string
  name: string
  origin: string
  destination: string
  estimatedKm: number
  active: boolean
}

export type DeliveryStatus = 'entregue' | 'nao_entregue' | 'reagendado' | 'pendente'

export interface DeliveryItem {
  id: string
  client: string
  address: string
  nf?: string
  status: DeliveryStatus
  notes?: string
  photo?: string
  signature?: string
}

export type TripStatus = 'em_andamento' | 'finalizada' | 'cancelada'

export interface Trip {
  id: string
  date: string
  driverId: string
  vehicleId: string
  routeId?: string
  startKm: number
  endKm?: number
  totalKm?: number
  startTime: string
  endTime?: string
  status: TripStatus
  deliveries: DeliveryItem[]
  notes?: string
  fuelCost?: number
}
