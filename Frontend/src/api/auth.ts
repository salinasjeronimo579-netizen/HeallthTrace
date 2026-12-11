import { request } from './cliente'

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

export const login = (email: string, password: string) =>
  request<LoginResponse>('/auth/login', { metodo: 'POST', cuerpo: { email, password } })
