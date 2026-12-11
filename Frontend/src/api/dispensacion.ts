import { request } from './cliente'

export interface Qr {
  token: string
  expiraEn: string
}

// Lo único que ve la farmacia (RN-02): sin historial ni diagnóstico
export interface ValidacionQr {
  prescripcionId: string
  items: { medicamento: string; dosis: string; cantidad: number }[]
}

export interface Dispensacion {
  id: string
  prescripcionId: string
  empleadoId: string
  createdAt: string
}

// Paciente
export const generarQr = (prescripcionId: string) =>
  request<Qr>(`/prescripciones/${prescripcionId}/qr`, { metodo: 'POST' })

// Farmacia
export const validarQr = (token: string) => request<ValidacionQr>('/qr/validar', { metodo: 'POST', cuerpo: { token } })

export const dispensar = (token: string) =>
  request<Dispensacion>('/dispensaciones', { metodo: 'POST', cuerpo: { token } })
