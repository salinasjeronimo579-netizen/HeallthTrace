import { useEffect, useState } from 'react'

import { mensajeDeError } from '../api/cliente'

// Ejecuta una llamada a la API cuando cambian "deps" y expone datos, error y carga.
// Mientras recarga conserva los datos anteriores para que la pantalla no parpadee.
export function useCarga<T>(cargar: () => Promise<T>, deps: unknown[]) {
  const [version, setVersion] = useState(0)
  const clave = JSON.stringify(deps) + version
  const [resultado, setResultado] = useState<{ clave: string; datos?: T; error?: string } | null>(null)

  useEffect(() => {
    let vigente = true
    cargar().then(
      (datos) => vigente && setResultado({ clave, datos }),
      (error) => vigente && setResultado((r) => ({ clave, datos: r?.datos, error: mensajeDeError(error) })),
    )
    return () => {
      vigente = false
    }
    // "cargar" cambia en cada render; la clave ya representa sus dependencias
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave])

  const cargando = resultado?.clave !== clave
  return {
    datos: resultado?.datos,
    error: cargando ? undefined : resultado?.error,
    cargando,
    recargar: () => setVersion((v) => v + 1),
  }
}

// Devuelve el valor después de "ms" sin cambios (para buscar mientras se escribe)
export function useDiferido<T>(valor: T, ms = 250): T {
  const [diferido, setDiferido] = useState(valor)
  useEffect(() => {
    const t = setTimeout(() => setDiferido(valor), ms)
    return () => clearTimeout(t)
  }, [valor, ms])
  return diferido
}
