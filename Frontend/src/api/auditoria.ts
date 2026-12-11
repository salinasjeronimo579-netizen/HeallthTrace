import { request } from './cliente'

export interface RegistroAuditoria {
  id: string
  usuarioId: string | null
  accion: string
  entidad: string
  entidadId: string | null
  ip: string | null
  createdAt: string
}

// Fechas en formato YYYY-MM-DD
export interface FiltrosAuditoria {
  usuarioId?: string
  accion?: string
  desde?: string
  hasta?: string
}

export const listarAuditoria = (filtros: FiltrosAuditoria) =>
  request<RegistroAuditoria[]>('/auditoria', { query: { ...filtros } })
