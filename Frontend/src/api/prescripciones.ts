import { request } from './cliente'

export interface Medicamento {
  id: number
  nombre: string
  concentracion: string
  presentacion: string
}

export interface ItemReceta {
  medicamento: Medicamento
  dosis: string
  frecuencia: string
  duracion: string
  cantidad: number
}

export type EstadoReceta = 'activa' | 'dispensada' | 'vencida'

export interface Prescripcion {
  id: string
  pacienteId: string
  medicoId: string
  entradaClinicaId: string
  estado: EstadoReceta
  venceEn: string
  createdAt: string
  items: ItemReceta[]
}

export interface NuevoItem {
  medicamentoId: number
  dosis: string
  frecuencia: string
  duracion: string
  cantidad: number
}

// Médico
export const buscarMedicamentos = (q: string) => request<Medicamento[]>('/medicamentos', { query: { q } })

export const crearPrescripcion = (datos: { pacienteId: string; entradaClinicaId: string; items: NuevoItem[] }) =>
  request<Prescripcion>('/prescripciones', { metodo: 'POST', cuerpo: datos })

// Paciente
export const misPrescripciones = () => request<Prescripcion[]>('/me/prescripciones')
