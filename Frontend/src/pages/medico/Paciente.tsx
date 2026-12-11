import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router'

import { listarEntradas, type Entrada } from '../../api/historia'
import { IconoFlecha, IconoLapiz, IconoReceta } from '../../components/Iconos'
import { LineaDeTiempo } from '../../components/LineaDeTiempo'
import { Alerta } from '../../components/ui/Alerta'
import { Boton } from '../../components/ui/Boton'
import { Esqueleto } from '../../components/ui/Esqueleto'
import { Vacio } from '../../components/ui/Vacio'
import { useCarga } from '../../hooks/useCarga'
import { useContext } from '../../sesion'
import { edad, formatoLargo } from '../../utils/fechas'
import { FormEntrada } from './FormEntrada'
import { FormReceta } from './FormReceta'
import { pacienteRecordado } from './pacienteGuardado'

export type Modo = { tipo: 'entrada' } | { tipo: 'correccion'; entrada: Entrada } | { tipo: 'receta'; entrada: Entrada }

export function Paciente() {
  const { id = '' } = useParams()
  const { usuario } = useContext()
  const paciente = pacienteRecordado(id)
  const historia = useCarga(() => listarEntradas(id), [id])
  const [modo, setModo] = useState<Modo>({ tipo: 'entrada' })
  const [resaltada, setResaltada] = useState<string | null>(null)
  const panel = useRef<HTMLElement>(null)

  // En móvil el panel queda debajo de la historia: llevarlo a la vista al cambiar de modo
  function abrir(nuevo: Modo) {
    setModo(nuevo)
    requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  if (!paciente) {
    return (
      <Vacio
        titulo="Abre al paciente desde la búsqueda"
        accion={
          <Link to="/pacientes" className="font-semibold text-teal underline underline-offset-4">
            Buscar paciente
          </Link>
        }
      >
        Para registrar o recetar necesitamos confirmar a quién pertenece esta historia.
      </Vacio>
    )
  }

  function alRegistrar(entrada: Entrada) {
    historia.recargar()
    setModo({ tipo: 'entrada' })
    setResaltada(entrada.id)
    setTimeout(() => setResaltada(null), 2400)
  }

  return (
    <>
      <Link
        to="/pacientes"
        className="group inline-flex items-center gap-2 text-sm font-semibold text-pizarra-suave hover:text-teal"
      >
        <IconoFlecha className="size-4 rotate-180 transition-transform group-hover:-translate-x-1" />
        Pacientes
      </Link>

      <header className="mt-4">
        <h1 className="text-[2rem] leading-tight font-extrabold tracking-[-0.03em] sm:text-[2.5rem]">
          {paciente.nombre}
        </h1>
        <p className="mt-2 text-pizarra-suave tabular-nums">
          {paciente.tipoDocumento} {paciente.documento} · {edad(paciente.fechaNacimiento)} años · nació el{' '}
          {formatoLargo(paciente.fechaNacimiento + 'T00:00:00')}
          {paciente.telefono && ` · ${paciente.telefono}`}
        </p>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-labelledby="titulo-historia">
          <h2 id="titulo-historia" className="text-xl font-bold tracking-[-0.02em]">
            Historia clínica
          </h2>
          <p className="mt-1 text-sm text-pizarra-suave">
            Las entradas no se editan ni se borran. Para corregir una, registra otra enlazada a ella.
          </p>
          <div className="mt-8">
            {historia.error && <Alerta>{historia.error}</Alerta>}
            {historia.cargando && !historia.datos && <Esqueleto filas={4} />}
            {historia.datos?.length === 0 && (
              <Vacio titulo="Todavía no hay entradas">
                Registra la primera consulta con el formulario. Desde cada entrada podrás emitir una receta.
              </Vacio>
            )}
            {!!historia.datos?.length && (
              <LineaDeTiempo
                entradas={historia.datos}
                resaltada={resaltada}
                autor={(e) => (e.medicoId === usuario?.id ? 'Registrada por ti' : 'Registrada por otro médico')}
                acciones={(entrada) => (
                  <>
                    <Boton
                      tamano="chico"
                      variante="secundario"
                      icono={<IconoReceta className="size-4" />}
                      onClick={() => abrir({ tipo: 'receta', entrada })}
                    >
                      Emitir receta
                    </Boton>
                    <Boton
                      tamano="chico"
                      variante="fantasma"
                      icono={<IconoLapiz className="size-4" />}
                      onClick={() => abrir({ tipo: 'correccion', entrada })}
                    >
                      Corregir
                    </Boton>
                  </>
                )}
              />
            )}
          </div>
        </section>

        <aside ref={panel} className="scroll-mt-32 lg:sticky lg:top-24 lg:self-start">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={modo.tipo === 'entrada' ? 'entrada' : `${modo.tipo}-${modo.entrada.id}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl bg-white p-6 shadow-[0_12px_32px_-14px_rgb(15_23_42/0.22)]"
            >
              {modo.tipo === 'receta' ? (
                <FormReceta pacienteId={id} entrada={modo.entrada} onCerrar={() => setModo({ tipo: 'entrada' })} />
              ) : (
                <FormEntrada
                  pacienteId={id}
                  corrige={modo.tipo === 'correccion' ? modo.entrada : undefined}
                  onCancelarCorreccion={() => setModo({ tipo: 'entrada' })}
                  onRegistrada={alRegistrar}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </>
  )
}
