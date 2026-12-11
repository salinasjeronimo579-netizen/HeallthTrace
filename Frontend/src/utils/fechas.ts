const fechaCorta = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' })
const fechaLarga = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' })
const fechaHora = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' })
const hora = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' })
const mes = new Intl.DateTimeFormat('es', { month: 'short' })

const DIA_MS = 86_400_000

export const formatoCorto = (iso: string | Date) => fechaCorta.format(new Date(iso))
export const formatoLargo = (iso: string | Date) => fechaLarga.format(new Date(iso))
export const formatoFechaHora = (iso: string | Date) => fechaHora.format(new Date(iso))
export const formatoHora = (iso: string | Date) => hora.format(new Date(iso))
export const nombreMes = (iso: string | Date) => mes.format(new Date(iso)).replace('.', '')

// "2026-12-10" a partir de una fecha local (para inputs type=date y filtros)
export function isoDia(fecha: Date): string {
  const desfase = fecha.getTimezoneOffset() * 60_000
  return new Date(fecha.getTime() - desfase).toISOString().slice(0, 10)
}

export function edad(fechaNacimiento: string): number {
  const nacimiento = new Date(fechaNacimiento + 'T00:00:00')
  const hoy = new Date()
  let anios = hoy.getFullYear() - nacimiento.getFullYear()
  const cumplioEsteAnio =
    hoy.getMonth() > nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() >= nacimiento.getDate())
  if (!cumplioEsteAnio) {
    anios--
  }
  return anios
}

// Fracción de vida que le queda a algo entre "desde" y "hasta" (1 = recién creado, 0 = vencido)
export function vidaRestante(desde: string, hasta: string, ahora = Date.now()): number {
  const inicio = new Date(desde).getTime()
  const fin = new Date(hasta).getTime()
  return Math.min(1, Math.max(0, (fin - ahora) / (fin - inicio)))
}

export function diasHasta(iso: string, ahora = Date.now()): number {
  return Math.ceil((new Date(iso).getTime() - ahora) / DIA_MS)
}

// "14:05" restantes para la cuenta regresiva del QR
export function cuentaRegresiva(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000))
  const minutos = Math.floor(total / 60)
  const segundos = total % 60
  return `${minutos}:${String(segundos).padStart(2, '0')}`
}
