import type { Paciente } from '../../api/usuarios'

// No hay GET /pacientes/{id}: se recuerda el paciente elegido para que el detalle sobreviva a una recarga
const clave = (id: string) => `healthtrace.paciente.${id}`

export function recordarPaciente(paciente: Paciente) {
  sessionStorage.setItem(clave(paciente.id), JSON.stringify(paciente))
}

export function pacienteRecordado(id: string): Paciente | null {
  try {
    return JSON.parse(sessionStorage.getItem(clave(id)) ?? 'null')
  } catch {
    return null
  }
}
