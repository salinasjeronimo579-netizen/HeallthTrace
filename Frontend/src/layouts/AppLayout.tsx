import { AnimatePresence, motion } from 'motion/react'
import { Link, NavLink, useLocation, useOutlet } from 'react-router'

import { IconoSalir } from '../components/Iconos'
import { Logo } from '../components/Logo'
import { Boton } from '../components/ui/Boton'
import { ROLES } from '../roles'
import { useContext } from '../sesion'
import { NAVEGACION } from './navegacion'

// Estructura de todas las pantallas con sesión: cabecera, navegación del rol y contenido animado.
export function AppLayout() {
  const { usuario, cerrarSesion } = useContext()
  const location = useLocation()
  // useOutlet congela la página que sale para que pueda animar su salida
  const pagina = useOutlet()
  if (!usuario) {
    return null
  }
  const enlaces = NAVEGACION[usuario.rol]

  return (
    <div className="min-h-dvh" data-rol={usuario.rol}>
      <header className="sticky top-0 z-20 border-b border-linea bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-6">
          <Link to="/" aria-label="Ir al inicio" className="rounded-lg">
            <Logo animado />
          </Link>
          <Navegacion enlaces={enlaces} className="hidden md:flex" />
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-bold">{usuario.nombre}</p>
              <p className="text-xs font-semibold text-rol">{ROLES[usuario.rol].nombre}</p>
            </div>
            <Boton variante="fantasma" tamano="chico" onClick={cerrarSesion} icono={<IconoSalir className="size-[18px]" />}>
              <span className="hidden sm:inline">Cerrar sesión</span>
              <span className="sm:hidden">Salir</span>
            </Boton>
          </div>
        </div>
        <Navegacion enlaces={enlaces} className="flex overflow-x-auto px-4 md:hidden" />
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 sm:py-14">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0.3, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {pagina}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

// El enlace activo lleva debajo un trazo del color del rol, con punto, que se desliza entre secciones
function Navegacion({ enlaces, className }: { enlaces: typeof NAVEGACION.admin; className: string }) {
  return (
    <nav aria-label="Secciones" className={`${className} gap-1`}>
      {enlaces.map((enlace) => (
        <NavLink
          key={enlace.a}
          to={enlace.a}
          end={enlace.a === '/'}
          className={({ isActive }) =>
            `relative flex h-12 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors duration-150 ${
              isActive ? 'text-rol' : 'text-pizarra-suave hover:text-pizarra'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="size-[18px] [&>svg]:size-full">{enlace.icono}</span>
              {enlace.etiqueta}
              {isActive && (
                <motion.span
                  layoutId={`trazo-${className}`}
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  className="absolute right-3 -bottom-px left-3 h-0.5 rounded-full bg-rol"
                >
                  <span className="absolute -top-[3px] -right-1 size-2 rounded-full bg-rol" />
                </motion.span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
