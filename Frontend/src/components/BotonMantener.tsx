import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useRef, type ReactNode } from 'react'

const DURACION = 1.2

// Para acciones que no se pueden deshacer (RN-03: dispensar una sola vez):
// hay que mantener presionado mientras un trazo llena el borde. Soltar antes cancela.
export function BotonMantener({
  onCompletar,
  cargando,
  children,
}: {
  onCompletar: () => void
  cargando: boolean
  children: ReactNode
}) {
  const progreso = useMotionValue(0)
  const relleno = useTransform(progreso, (p) => `scaleX(${p})`)
  const offset = useTransform(progreso, (p) => 1 - p)
  const animacion = useRef<ReturnType<typeof animate> | null>(null)

  function empezar() {
    if (cargando) {
      return
    }
    animacion.current?.stop()
    animacion.current = animate(progreso, 1, {
      duration: DURACION * (1 - progreso.get()),
      ease: 'linear',
      onComplete: onCompletar,
    })
  }

  function soltar() {
    if (progreso.get() >= 1) {
      return
    }
    animacion.current?.stop()
    animacion.current = animate(progreso, 0, { duration: 0.3, ease: [0.16, 1, 0.3, 1] })
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      onPointerDown={empezar}
      onPointerUp={soltar}
      onPointerLeave={soltar}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault()
          empezar()
        }
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          soltar()
        }
      }}
      aria-busy={cargando}
      className="relative h-14 w-full touch-none overflow-hidden rounded-xl bg-teal font-bold text-white shadow-[0_6px_16px_-6px_rgb(13_115_119/0.55)] select-none aria-busy:cursor-progress"
    >
      <motion.span aria-hidden="true" style={{ transform: relleno }} className="absolute inset-0 origin-left bg-teal-hondo" />
      <svg aria-hidden="true" className="pointer-events-none absolute inset-[1.5px] size-[calc(100%-3px)] overflow-visible">
        <motion.rect
          width="100%"
          height="100%"
          rx="10.5"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          style={{ strokeDashoffset: offset }}
          className="stroke-cian-claro"
        />
      </svg>
      <span className="relative">{cargando ? 'Registrando entrega…' : children}</span>
    </motion.button>
  )
}
