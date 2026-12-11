import { request } from './cliente'

export interface Entrada {
  id: string
  pacienteId: string
  medicoId: string
  motivo: string
  diagnostico: string
  tratamiento: string
  entradaPreviaId: string | null
  createdAt: string
}

export interface NuevaEntrada {
  motivo: string
  diagnostico: string
  tratamiento: string
  // Solo si corrige otra entrada (RN-01: las entradas no se editan)
  entradaPreviaId?: string
}

// Médico
export const listarEntradas = (pacienteId: string) => request<Entrada[]>(`/pacientes/${pacienteId}/entradas`)

export const registrarEntrada = (pacienteId: string, entrada: NuevaEntrada) =>
  request<Entrada>(`/pacientes/${pacienteId}/entradas`, { metodo: 'POST', cuerpo: entrada })

// Paciente
export const misEntradas = () => request<Entrada[]>('/me/entradas')
