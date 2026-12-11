import type { Rol } from './api/auth'

export const ROLES: Record<Rol, { nombre: string; descripcion: string }> = {
  admin: {
    nombre: 'Administrador',
    descripcion: 'Gestionas usuarios, farmacias y catálogos. Por privacidad, no ves datos clínicos.',
  },
  medico: {
    nombre: 'Médico',
    descripcion: 'Registras entradas clínicas y emites las prescripciones de tus pacientes.',
  },
  paciente: {
    nombre: 'Paciente',
    descripcion: 'Consultas tu historial y generas el QR para retirar tus medicamentos.',
  },
  farmacia: {
    nombre: 'Empleado de farmacia',
    descripcion: 'Escaneas el QR y registras la entrega, sin ver el historial ni el diagnóstico.',
  },
}
