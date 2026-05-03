'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { Driver, Route, Trip, User, Vehicle } from '@/lib/types'
import { storage } from '@/lib/storage'

interface AppContextValue {
  currentUser: User | null
  vehicles: Vehicle[]
  drivers: Driver[]
  routes: Route[]
  trips: Trip[]
  login: (username: string, password: string) => User | null
  logout: () => void
  refresh: () => void
  setVehicles: (v: Vehicle[]) => void
  setDrivers: (d: Driver[]) => void
  setRoutes: (r: Route[]) => void
  addTrip: (trip: Trip) => void
  updateTrip: (trip: Trip) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [vehicles, setVehiclesState] = useState<Vehicle[]>([])
  const [drivers, setDriversState] = useState<Driver[]>([])
  const [routes, setRoutesState] = useState<Route[]>([])
  const [trips, setTripsState] = useState<Trip[]>([])

  function load() {
    storage.init()
    setCurrentUser(storage.getCurrentUser())
    setVehiclesState(storage.getVehicles())
    setDriversState(storage.getDrivers())
    setRoutesState(storage.getRoutes())
    setTripsState(storage.getTrips())
  }

  useEffect(() => { load() }, [])

  function login(username: string, password: string) {
    const user = storage.login(username, password)
    setCurrentUser(user)
    return user
  }

  function logout() {
    storage.logout()
    setCurrentUser(null)
  }

  function setVehicles(v: Vehicle[]) {
    storage.setVehicles(v)
    setVehiclesState(v)
  }

  function setDrivers(d: Driver[]) {
    storage.setDrivers(d)
    setDriversState(d)
  }

  function setRoutes(r: Route[]) {
    storage.setRoutes(r)
    setRoutesState(r)
  }

  function addTrip(trip: Trip) {
    storage.addTrip(trip)
    setTripsState(prev => [trip, ...prev])
  }

  function updateTrip(trip: Trip) {
    storage.updateTrip(trip)
    setTripsState(prev => prev.map(t => (t.id === trip.id ? trip : t)))
  }

  return (
    <AppContext.Provider value={{
      currentUser, vehicles, drivers, routes, trips,
      login, logout, refresh: load,
      setVehicles, setDrivers, setRoutes, addTrip, updateTrip,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
