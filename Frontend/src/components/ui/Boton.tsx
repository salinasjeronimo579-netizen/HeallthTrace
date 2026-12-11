import { motion, type HTMLMotionProps } from 'motion/react'
import type { ReactNode } from 'react'

type Variante = 'primario' | 'secundario' | 'fantasma'

const VARIANTES: Record<Variante, string> = {
  primario:
    'bg-teal text-white shadow-[0_6px_16px_-6px_rgb(13_115_119/0.55)] hover:bg-teal-hondo disabled:bg-teal-hondo',
  secundario: 'border border-linea bg-white text-pizarra hover:border-teal/50 hover:text-teal',
  fantasma: 'text-pizarra-suave hover:bg-bruma hover:text-teal',
}

const TAMANOS = {
  normal: 'h-12 px-5 text-base',
  chico: 'h-10 px-3.5 text-sm',
}

type Props = Omit<HTMLMotionProps<'button'>, 'children'> & {
  variante?: Variante
  tamano?: keyof typeof TAMANOS
  cargando?: boolean
  icono?: ReactNode
  children?: ReactNode
}

// Botón de la app: se comprime al pulsar y, mientras carga, un trazo recorre su borde.
export function Boton({
  variante = 'primario',
  tamano = 'normal',
  cargando = false,
  icono,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}: Props) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 600, damping: 30 }}
      disabled={disabled || cargando}
      aria-busy={cargando}
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl font-bold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-70 aria-busy:cursor-progress aria-busy:opacity-100 ${VARIANTES[variante]} ${TAMANOS[tamano]} ${className}`}
      {...props}
    >
      {icono}
      {children}
      {cargando && (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-[1.5px] size-[calc(100%-3px)] overflow-visible">
          <rect
            width="100%"
            height="100%"
            rx="10.5"
            pathLength={1}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            className={`animate-[trazar_1.4s_linear_infinite] [stroke-dasharray:0.16_0.84] ${
              variante === 'primario' ? 'stroke-cian-claro' : 'stroke-cian'
            }`}
          />
        </svg>
      )}
    </motion.button>
  )
}
