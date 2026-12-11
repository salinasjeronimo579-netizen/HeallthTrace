import type { ReactNode } from 'react'

import type { Rol } from '../api/auth'
import { IconoHistorial, IconoInicio, IconoPulso, IconoQr, IconoReceta, IconoUsuarios } from '../components/Iconos'

export interface Enlace {
  a: string
  etiqueta: string
  descripcion: string
  icono: ReactNode
  // La función más usada del rol: en el inicio se muestra como botón relleno
  principal?: boolean
}

const INICIO: Enlace = { a: '/', etiqueta: 'Inicio', descripcion: '', icono: <IconoInicio /> }

// Qué secciones ve cada rol (RN-02: cada rol ve solo lo suyo)
export const NAVEGACION: Record<Rol, Enlace[]> = {
  admin: [
    INICIO,
    {
      a: '/usuarios',
      principal: true,
      etiqueta: 'Usuarios',
      descripcion: 'Crea cuentas, edita datos y activa o desactiva el acceso.',
      icono: <IconoUsuarios />,
    },
    {
      a: '/auditoria',
      etiqueta: 'Auditoría',
      descripcion: 'Revisa quién hizo qué y cuándo en el sistema.',
      icono: <IconoPulso />,
    },
  ],
  medico: [
    INICIO,
    {
      a: '/pacientes',
      etiqueta: 'Pacientes',
      descripcion: 'Busca un paciente, registra entradas clínicas y emite recetas.',
      icono: <IconoUsuarios />,
    },
  ],
  paciente: [
    INICIO,
    {
      a: '/historial',
      etiqueta: 'Mi historial',
      descripcion: 'Todas tus consultas, de la más reciente a la más antigua.',
      icono: <IconoHistorial />,
    },
    {
      a: '/recetas',
      principal: true,
      etiqueta: 'Mis recetas',
      descripcion: 'Tus prescripciones y el QR para retirarlas en la farmacia.',
      icono: <IconoReceta />,
    },
  ],
  farmacia: [
    INICIO,
    {
      a: '/dispensar',
      etiqueta: 'Dispensar',
      descripcion: 'Escanea el QR del paciente y entrega los medicamentos.',
      icono: <IconoQr />,
    },
  ],
}
