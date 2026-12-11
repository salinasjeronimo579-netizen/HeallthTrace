import { motion } from 'motion/react'
import { Link } from 'react-router'

import { Flujo } from '../components/Flujo'
import { IconoFlecha } from '../components/Iconos'
import { Simbolo } from '../components/Logo'
import { NAVEGACION, type Enlace } from '../layouts/navegacion'
import { ROLES } from '../roles'
import { useContext } from '../sesion'
import { formatoFechaHora } from '../utils/fechas'

export function Inicio() {
  const { usuario, expira } = useContext()
  if (!usuario) {
    return null
  }
  const rol = ROLES[usuario.rol]
  const secciones = NAVEGACION[usuario.rol].filter((e) => e.a !== '/')
  // La principal va primero; si el rol no marca ninguna, la primera lo es
  const ordenadas = [...secciones].sort((a, b) => Number(!!b.principal) - Number(!!a.principal))

  return (
    <>
      {/* Franja del rol: tono plano del color del usuario y el símbolo dibujándose en ese color */}
      <section className="entrar relative isolate overflow-hidden rounded-3xl bg-rol-fondo px-6 pt-10 pb-12 sm:px-12 sm:pt-12">
        <Simbolo
          animado
          heredado
          className="pointer-events-none absolute -right-24 -bottom-28 -z-10 size-72 text-rol opacity-[0.08] sm:-top-24 sm:-right-16 sm:bottom-auto sm:size-[30rem] sm:opacity-[0.13]"
        />
        <p className="flex flex-wrap items-center gap-2.5 text-pizarra-suave">
          <span className="inline-flex items-center gap-2 rounded-full bg-rol px-3.5 py-1 text-sm font-bold text-white">
            <span className="size-2 rounded-full bg-rol-claro" aria-hidden="true" />
            {rol.nombre}
          </span>
          <span className="sr-only">es tu rol.</span>
        </p>
        <h1 className="mt-5 max-w-[18ch] text-4xl leading-[1.05] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl">
          Hola, {usuario.nombre}
        </h1>
        <p className="mt-4 max-w-[52ch] text-lg text-pretty text-pizarra-suave">{rol.descripcion}</p>

        <div className="mt-12 max-w-3xl">
          <Flujo activo={usuario.rol} grande />
        </div>
      </section>

      <section className="mt-6" aria-label="Qué puedes hacer">
        <ul className={`grid gap-4 ${ordenadas.length > 1 ? 'md:grid-cols-[1.35fr_1fr]' : ''}`}>
          {ordenadas.map((seccion, i) => (
            <Funcion key={seccion.a} enlace={seccion} principal={i === 0} indice={i} />
          ))}
        </ul>
      </section>

      <p className="mt-10 text-sm text-pizarra-suave">
        Tu sesión vence el{' '}
        <span className="font-semibold text-pizarra tabular-nums">{expira ? formatoFechaHora(expira) : '—'}</span>.
      </p>
    </>
  )
}

// Botón grande de una función del rol. Al pasar el cursor, el trazo inferior se llena hasta el punto
// y la flecha avanza; al presionar, el botón se hunde.
function Funcion({ enlace, principal, indice }: { enlace: Enlace; principal: boolean; indice: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 + indice * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileTap={{ scale: 0.98 }}
    >
      <Link
        to={enlace.a}
        className={`group flex h-full min-h-56 flex-col rounded-3xl p-7 transition-colors duration-200 sm:p-8 ${
          principal ? 'bg-rol text-white' : 'bg-white text-pizarra hover:bg-rol-fondo'
        }`}
      >
        <span
          className={`grid size-14 place-items-center rounded-2xl transition-transform duration-300 ease-[var(--ease-salida)] group-hover:-translate-y-1 group-hover:-rotate-3 [&>svg]:size-7 ${
            principal ? 'bg-white/15 text-white' : 'bg-rol-fondo text-rol group-hover:bg-white'
          }`}
        >
          {enlace.icono}
        </span>

        <span className="mt-auto block pt-10">
          <span className="block text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl">{enlace.etiqueta}</span>
          <span className={`mt-1.5 block max-w-[42ch] ${principal ? 'text-white/90' : 'text-pizarra-suave'}`}>
            {enlace.descripcion}
          </span>
        </span>

        <span className="mt-6 flex items-center gap-4" aria-hidden="true">
          <span className={`relative h-0.5 flex-1 rounded-full ${principal ? 'bg-white/30' : 'bg-linea'}`}>
            <span
              className={`absolute inset-0 origin-left scale-x-0 rounded-full transition-transform duration-500 ease-[var(--ease-salida)] group-hover:scale-x-100 group-focus-visible:scale-x-100 ${
                principal ? 'bg-white' : 'bg-rol'
              }`}
            />
            <span
              className={`absolute -top-[3px] -right-1 size-2 rounded-full ${principal ? 'bg-rol-claro' : 'bg-rol'}`}
            />
          </span>
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-full transition-transform duration-300 ease-[var(--ease-salida)] group-hover:translate-x-1 ${
              principal ? 'bg-white text-rol' : 'bg-rol text-white'
            }`}
          >
            <IconoFlecha className="size-5" />
          </span>
        </span>
      </Link>
    </motion.li>
  )
}
