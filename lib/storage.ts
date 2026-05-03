import { Driver, Route, Trip, User, Vehicle } from './types'

const KEYS = {
  users: 'delivery_users',
  vehicles: 'delivery_vehicles',
  drivers: 'delivery_drivers',
  routes: 'delivery_routes',
  trips: 'delivery_trips',
  currentUser: 'delivery_current_user',
}

const DEFAULT_USERS: User[] = [
  { id: '1', name: 'Gerente', username: 'gerente', password: '1234', role: 'gerente' },
  { id: '2', name: 'Motorista João', username: 'joao', password: '1234', role: 'operador' },
  { id: '3', name: 'Motorista Pedro', username: 'pedro', password: '1234', role: 'operador' },
]

const DEFAULT_VEHICLES: Vehicle[] = [
  { id: '1', plate: 'ABC-1234', model: 'Fiorino', year: 2020, active: true },
  { id: '2', plate: 'DEF-5678', model: 'Sprinter', year: 2021, active: true },
]

const DEFAULT_DRIVERS: Driver[] = [
  { id: '1', name: 'João Silva', cpf: '111.222.333-44', phone: '(11) 99999-0001', active: true },
  { id: '2', name: 'Pedro Santos', cpf: '555.666.777-88', phone: '(11) 99999-0002', active: true },
]

const DEFAULT_ROUTES: Route[] = [
  { id: '1', name: 'Rota Centro', origin: 'Depósito', destination: 'Centro', estimatedKm: 30, active: true },
  { id: '2', name: 'Rota Norte', origin: 'Depósito', destination: 'Zona Norte', estimatedKm: 45, active: true },
]

function get<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const item = localStorage.getItem(key)
    if (!item) return fallback
    return JSON.parse(item) as T
  } catch {
    return fallback
  }
}

function set<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

function init(): void {
  if (typeof window === 'undefined') return
  if (!localStorage.getItem(KEYS.users)) set(KEYS.users, DEFAULT_USERS)
  if (!localStorage.getItem(KEYS.vehicles)) set(KEYS.vehicles, DEFAULT_VEHICLES)
  if (!localStorage.getItem(KEYS.drivers)) set(KEYS.drivers, DEFAULT_DRIVERS)
  if (!localStorage.getItem(KEYS.routes)) set(KEYS.routes, DEFAULT_ROUTES)
  if (!localStorage.getItem(KEYS.trips)) set(KEYS.trips, [])
}

export const storage = {
  init,
  getUsers: () => get<User[]>(KEYS.users, DEFAULT_USERS),
  getVehicles: () => get<Vehicle[]>(KEYS.vehicles, DEFAULT_VEHICLES),
  getDrivers: () => get<Driver[]>(KEYS.drivers, DEFAULT_DRIVERS),
  getRoutes: () => get<Route[]>(KEYS.routes, DEFAULT_ROUTES),
  getTrips: () => get<Trip[]>(KEYS.trips, []),
  getCurrentUser: () => get<User | null>(KEYS.currentUser, null),

  setVehicles: (v: Vehicle[]) => set(KEYS.vehicles, v),
  setDrivers: (d: Driver[]) => set(KEYS.drivers, d),
  setRoutes: (r: Route[]) => set(KEYS.routes, r),
  setTrips: (t: Trip[]) => set(KEYS.trips, t),
  setCurrentUser: (u: User | null) => set(KEYS.currentUser, u),

  login: (username: string, password: string): User | null => {
    const users = get<User[]>(KEYS.users, DEFAULT_USERS)
    const user = users.find(u => u.username === username && u.password === password)
    if (user) set(KEYS.currentUser, user)
    return user ?? null
  },

  logout: () => set(KEYS.currentUser, null),

  addTrip: (trip: Trip) => {
    const trips = get<Trip[]>(KEYS.trips, [])
    set(KEYS.trips, [trip, ...trips])
  },

  updateTrip: (trip: Trip) => {
    const trips = get<Trip[]>(KEYS.trips, [])
    set(KEYS.trips, trips.map(t => (t.id === trip.id ? trip : t)))
  },
}
