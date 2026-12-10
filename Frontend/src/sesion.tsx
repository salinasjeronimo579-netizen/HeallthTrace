import { createContext, useContext as useReactContext, useState, type ReactNode } from 'react'

import { login as loginApi, type LoginResponse, type Usuario } from './api'

const CLAVE = 'healthtrace.sesion'

interface Sesion {
  token: string | null
  usuario: Usuario | null
  iniciarSesion: (email: string, password: string) => Promise<void>
  cerrarSesion: () => void
}

const SesionContext = createContext<Sesion | null>(null)

// Lee la sesión guardada y la descarta si el JWT ya expiró (claim exp, en segundos)
function leerSesion(): LoginResponse | null {
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as LoginResponse | null
    if (!guardada) {
      return null
    }
    const payload = JSON.parse(atob(guardada.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem(CLAVE)
      return null
    }
    return guardada
  } catch {
    localStorage.removeItem(CLAVE)
    return null
  }
}

export function SesionProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState(leerSesion)

  async function iniciarSesion(email: string, password: string) {
    const respuesta = await loginApi(email, password)
    localStorage.setItem(CLAVE, JSON.stringify(respuesta))
    setSesion(respuesta)
  }

  function cerrarSesion() {
    localStorage.removeItem(CLAVE)
    setSesion(null)
  }

  return (
    <SesionContext.Provider
      value={{
        token: sesion?.token ?? null,
        usuario: sesion?.usuario ?? null,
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
