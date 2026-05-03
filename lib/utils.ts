export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-')
  return `${d}/${m}/${y}`
}

export function today(): string {
  return new Date().toISOString().split('T')[0]
}

export function nowTime(): string {
  return new Date().toTimeString().slice(0, 5)
}

export function formatKm(km: number): string {
  return km.toLocaleString('pt-BR') + ' km'
}
