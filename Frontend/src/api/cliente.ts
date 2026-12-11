// Único punto donde se llama a fetch. Cada módulo de api/ usa request() con su ruta.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

export const CLAVE_SESION = 'healthtrace.sesion'
// Se emite cuando el backend rechaza el token (401): la sesión lo escucha y se cierra.
export const EVENTO_SESION_EXPIRADA = 'healthtrace:sesion-expirada'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type Opciones = {
  metodo?: 'GET' | 'POST' | 'PATCH'
  cuerpo?: unknown
  query?: Record<string, string | undefined>
}

const MENSAJES: Record<number, string> = {
  0: 'No hay conexión con el servidor.',
  401: 'Tu sesión terminó. Vuelve a iniciar sesión.',
  403: 'No tienes permiso para hacer esto.',
  404: 'No encontramos lo que buscas.',
}

function leerToken(): string | null {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_SESION) ?? 'null')?.token ?? null
  } catch {
    return null
  }
}

export async function request<T>(ruta: string, { metodo = 'GET', cuerpo, query }: Opciones = {}): Promise<T> {
  const url = new URL(API_URL + ruta)
  for (const [clave, valor] of Object.entries(query ?? {})) {
    if (valor) {
      url.searchParams.set(clave, valor)
    }
  }

  const token = leerToken()
  const headers: Record<string, string> = {}
  if (cuerpo !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let respuesta: Response
  try {
    respuesta = await fetch(url, {
      method: metodo,
      headers,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    })
  } catch {
    throw new ApiError(0, MENSAJES[0])
  }

  if (respuesta.status === 401 && token) {
    window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA))
  }
  if (!respuesta.ok) {
    // Los errores del backend llegan como ProblemDetail de Spring: { title, status, detail }
    const problema = await respuesta.json().catch(() => null)
    const mensaje = problema?.detail ?? MENSAJES[respuesta.status] ?? 'Algo salió mal. Inténtalo de nuevo.'
    throw new ApiError(respuesta.status, mensaje)
  }
  return respuesta.status === 204 ? (undefined as T) : respuesta.json()
}

export function mensajeDeError(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Algo salió mal. Inténtalo de nuevo.'
}
