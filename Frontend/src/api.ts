// Cliente HTTP con fetch nativo. Los errores del backend llegan como ProblemDetail de Spring.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

export type Rol = 'admin' | 'medico' | 'paciente' | 'farmacia'

export interface Usuario {
  id: string
  nombre: string
  email: string
  rol: Rol
  activo: boolean
  createdAt: string
}

export interface LoginResponse {
  token: string
  usuario: Usuario
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  let respuesta: Response
  try {
    respuesta = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
  } catch {
    throw new ApiError(0, 'No hay conexión con el servidor.')
  }

  if (!respuesta.ok) {
    const problema = await respuesta.json().catch(() => null)
    throw new ApiError(respuesta.status, problema?.detail ?? 'No se pudo iniciar sesión.')
  }
  return respuesta.json()
}
