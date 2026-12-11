import { Navigate, Outlet } from 'react-router'

import type { Rol } from '../api/auth'
import { useContext } from '../sesion'

// Sin sesión, todo lleva a /login
export function Protegida() {
  const { usuario } = useContext()
  return usuario ? <Outlet /> : <Navigate to="/login" replace />
}

// Con sesión, /login lleva al inicio
export function SoloInvitado() {
  const { usuario } = useContext()
  return usuario ? <Navigate to="/" replace /> : <Outlet />
}

// Cada sección solo se abre para su rol (el backend también lo valida)
export function SoloRol({ roles }: { roles: Rol[] }) {
  const { usuario } = useContext()
  return usuario && roles.includes(usuario.rol) ? <Outlet /> : <Navigate to="/" replace />
}
