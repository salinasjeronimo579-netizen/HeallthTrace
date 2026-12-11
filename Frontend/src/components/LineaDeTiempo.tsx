import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'

import type { Entrada } from '../api/historia'
import { formatoCorto, formatoHora, nombreMes } from '../utils/fechas'

// Historia clínica como un trazo vertical. Las entradas no se editan (RN-01):
// una corrección es una entrada nueva enlazada a la original, que queda atenuada.
export function LineaDeTiempo({
  entradas,
  resaltada,
  acciones,
  autor,
}: {
  entradas: Entrada[]
  resaltada?: string | null
  acciones?: (entrada: Entrada) => ReactNode
  autor?: (entrada: Entrada) => string
}) {
  const [enfocada, setEnfocada] = useState<string | null>(null)
  const porId = new Map(entradas.map((e) => [e.id, e]))
  const corregidaPor = new Map(
    entradas.filter((e) => e.entradaPreviaId).map((e) => [e.entradaPreviaId as string, e]),
  )

  function irA(id: string) {
    setEnfocada(id)
    document.getElementById(`entrada-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => setEnfocada(null), 1800)
  }

  return (
    <ol className="relative">
      {entradas.map((entrada, i) => {
        const fecha = new Date(entrada.createdAt)
        const previa = entrada.entradaPreviaId ? porId.get(entrada.entradaPreviaId) : undefined
        const correccion = corregidaPor.get(entrada.id)
        const destacada = entrada.id === resaltada || entrada.id === enfocada
        const ultima = i === entradas.length - 1

        return (
          <motion.li
            key={entrada.id}
            id={`entrada-${entrada.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i, 6) * 0.07, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="grid scroll-mt-28 grid-cols-[3.25rem_1.75rem_1fr] sm:grid-cols-[4.5rem_2.5rem_1fr]"
          >
            <div className="pt-0.5 text-right">
              <p className="text-2xl leading-none font-extrabold tracking-[-0.03em] tabular-nums sm:text-3xl">
                {fecha.getDate()}
              </p>
              <p className="mt-1 text-xs font-semibold text-pizarra-suave uppercase">
                {nombreMes(fecha)} {fecha.getFullYear() !== new Date().getFullYear() && fecha.getFullYear()}
              </p>
              <p className="mt-0.5 text-xs text-pizarra-suave tabular-nums">{formatoHora(fecha)}</p>
            </div>

            <div className="relative flex justify-center" aria-hidden="true">
              <motion.span
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: Math.min(i, 6) * 0.07 + 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute top-3 w-0.5 origin-top bg-linea ${ultima ? 'h-0' : '-bottom-3'}`}
              />
              <span
                className={`relative mt-1.5 size-3.5 rounded-full border-2 ${
                  previa
                    ? 'border-cian bg-cian'
                    : correccion
                      ? 'border-linea bg-bruma-clara'
                      : 'border-teal bg-bruma-clara'
                }`}
              />
            </div>

            <motion.article
              animate={{
                backgroundColor: destacada ? 'rgb(230 244 244 / 1)' : 'rgb(230 244 244 / 0)',
              }}
              transition={{ duration: 0.5 }}
              className={`-mt-2 mb-8 rounded-2xl px-4 py-3 sm:px-5`}
            >
              {previa && (
                <button
                  type="button"
                  onClick={() => irA(previa.id)}
                  className="mb-2 inline-flex items-center gap-2 rounded-full bg-cian/10 px-3 py-1 text-xs font-bold text-cian transition-colors hover:bg-cian/15"
                >
                  <span className="size-1.5 rounded-full bg-cian" aria-hidden="true" />
                  Corrige la entrada del {formatoCorto(previa.createdAt)}
                </button>
              )}
              <h3 className="text-lg font-bold tracking-[-0.01em] text-pretty">{entrada.motivo}</h3>
              <p className="mt-2 max-w-[68ch] text-pretty text-pizarra-suave">
                <span className="font-semibold text-pizarra">Diagnóstico. </span>
                {entrada.diagnostico}
              </p>
              <p className="mt-1.5 max-w-[68ch] text-pretty text-pizarra-suave">
                <span className="font-semibold text-pizarra">Tratamiento. </span>
                {entrada.tratamiento}
              </p>
              {(correccion || autor) && (
                <p className="mt-3 text-xs text-pizarra-suave">
                  {autor?.(entrada)}
                  {autor && correccion && ' · '}
                  {correccion && (
                    <button
                      type="button"
                      onClick={() => irA(correccion.id)}
                      className="font-semibold underline decoration-linea underline-offset-4 hover:text-teal"
                    >
                      Corregida el {formatoCorto(correccion.createdAt)}
                    </button>
                  )}
                </p>
              )}
              {acciones && <div className="mt-4 flex flex-wrap gap-2">{acciones(entrada)}</div>}
            </motion.article>
          </motion.li>
        )
      })}
    </ol>
  )
}
