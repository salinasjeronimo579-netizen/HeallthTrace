import { createContext, useContext as useReactContext, useEffect, useState, type ReactNode } from 'react'

import { login as loginApi, type LoginResponse, type Usuario } from './api/auth'
import { CLAVE_SESION, EVENTO_SESION_EXPIRADA } from './api/cliente'

interface Sesion {
  token: string | null
  usuario: Usuario | null
  expira: Date | null
  iniciarSesion: (email: string, password: string) => Promise<void>
  cerrarSesion: () => void
}

const SesionContext = createContext<Sesion | null>(null)

// Fecha de vencimiento del JWT (claim exp, en segundos). El payload va en base64url.
function expiracionDe(token: string): Date {
  const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
  return new Date(payload.exp * 1000)
}

// Lee la sesión guardada y la descarta si el JWT ya expiró
function leerSesion(): LoginResponse | null {
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE_SESION) ?? 'null') as LoginResponse | null
    if (!guardada) {
      return null
    }
    if (expiracionDe(guardada.token).getTime() < Date.now()) {
      localStorage.removeItem(CLAVE_SESION)
      return null
    }
    return guardada
  } catch {
    localStorage.removeItem(CLAVE_SESION)
    return null
  }
}

export function SesionProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState(leerSesion)

  async function iniciarSesion(email: string, password: string) {
    const respuesta = await loginApi(email, password)
    localStorage.setItem(CLAVE_SESION, JSON.stringify(respuesta))
    setSesion(respuesta)
  }

  function cerrarSesion() {
    localStorage.removeItem(CLAVE_SESION)
    setSesion(null)
  }

  // Si el backend rechaza el token (vencido o inválido), se cierra la sesión
  useEffect(() => {
    window.addEventListener(EVENTO_SESION_EXPIRADA, cerrarSesion)
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, cerrarSesion)
  }, [])

  return (
    <SesionContext.Provider
      value={{
        token: sesion?.token ?? null,
        usuario: sesion?.usuario ?? null,
        expira: sesion ? expiracionDe(sesion.token) : null,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </SesionContext.Provider>
  )
}

// Hook personalizado de la sesión. Se llama igual que el de React, por eso aquel se importa como useReactContext.
// eslint-disable-next-line react-refresh/only-export-components
export function useContext(): Sesion {
  const sesion = useReactContext(SesionContext)
  if (!sesion) {
    throw new Error('useContext debe usarse dentro de <SesionProvider>')
  }
  return sesion
}
