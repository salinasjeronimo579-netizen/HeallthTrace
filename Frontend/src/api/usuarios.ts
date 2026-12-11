import type { Rol, Usuario } from './auth'
import { request } from './cliente'

export interface Paciente {
  id: string
  nombre: string
  tipoDocumento: string
  documento: string
  fechaNacimiento: string
  telefono: string | null
}

export interface TipoDocumento {
  id: number
  codigo: string
  nombre: string
}

export interface Especialidad {
  id: number
  nombre: string
}

export interface Farmacia {
  id: string
  nombre: string
  nit: string
  direccion: string
}

// Los campos extra dependen del rol (paciente, médico o farmacia)
export interface NuevoUsuario {
  nombre: string
  email: string
  password: string
  rol: Rol
  tipoDocumentoId?: number
  documento?: string
  fechaNacimiento?: string
  telefono?: string
  registroMedico?: string
  especialidadId?: number
  farmaciaId?: string
}

// Admin
export const listarUsuarios = () => request<Usuario[]>('/usuarios')

export const crearUsuario = (usuario: NuevoUsuario) =>
  request<Usuario>('/usuarios', { metodo: 'POST', cuerpo: usuario })

export const actualizarUsuario = (id: string, datos: { nombre: string; email: string }) =>
  request<Usuario>(`/usuarios/${id}`, { metodo: 'PATCH', cuerpo: datos })

export const cambiarEstadoUsuario = (id: string, activo: boolean) =>
  request<Usuario>(`/usuarios/${id}/estado`, { metodo: 'PATCH', cuerpo: { activo } })

export const listarTiposDocumento = () => request<TipoDocumento[]>('/tipos-documento')
export const listarEspecialidades = () => request<Especialidad[]>('/especialidades')
export const listarFarmacias = () => request<Farmacia[]>('/farmacias')

// Médico
export const buscarPacientes = (q: string) => request<Paciente[]>('/pacientes', { query: { q } })
