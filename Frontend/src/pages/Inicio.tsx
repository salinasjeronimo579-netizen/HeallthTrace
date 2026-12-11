import { motion } from 'motion/react'
import { Link } from 'react-router'

import { Flujo } from '../components/Flujo'
import { IconoFlecha } from '../components/Iconos'
import { NAVEGACION } from '../layouts/navegacion'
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

  return (
    <>
      <section className="entrar">
        <h1 className="text-4xl leading-tight font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
          Hola, {usuario.nombre}
        </h1>
        <p className="mt-4 flex flex-wrap items-center gap-2.5 text-lg text-pizarra-suave">
          Entraste como
          <span className="inline-flex items-center gap-2 rounded-full bg-teal px-3.5 py-1 text-base font-bold text-white">
            <span className="size-2 rounded-full bg-cian-claro" aria-hidden="true" />
            {rol.nombre}
          </span>
        </p>
        <p className="mt-4 max-w-[60ch] text-pretty text-pizarra-suave">{rol.descripcion}</p>
      </section>

      <section className="mt-12" aria-label="Qué puedes hacer">
        <ul className="border-t border-linea">
          {secciones.map((seccion, i) => (
            <motion.li
              key={seccion.a}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="border-b border-linea"
            >
              <Link
                to={seccion.a}
                className="group flex items-center gap-5 py-6 transition-colors duration-150 hover:text-teal"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-bruma text-teal transition-colors duration-200 group-hover:bg-teal group-hover:text-white [&>svg]:size-6">
                  {seccion.icono}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xl font-bold tracking-[-0.02em]">{seccion.etiqueta}</span>
                  <span className="block text-pizarra-suave">{seccion.descripcion}</span>
                </span>
                <IconoFlecha className="size-6 shrink-0 text-pizarra-suave transition-transform duration-200 ease-[var(--ease-salida)] group-hover:translate-x-1.5 group-hover:text-teal" />
              </Link>
            </motion.li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-xl font-bold tracking-[-0.02em]">
          {usuario.rol === 'admin' ? 'El recorrido que supervisas' : 'Tu lugar en el recorrido'}
        </h2>
        <p className="mt-1 text-sm text-pizarra-suave">
          Cada prescripción pasa por estos tres pasos y se dispensa una sola vez.
        </p>
        <div className="mt-10 sm:mt-12">
          <Flujo activo={usuario.rol} grande />
        </div>
      </section>

      <p className="mt-14 text-sm text-pizarra-suave">
        Tu sesión vence el <span className="font-semibold text-pizarra tabular-nums">{expira ? formatoFechaHora(expira) : '—'}</span>.
      </p>
    </>
  )
}
