import { motion } from 'motion/react'
import type { ReactNode } from 'react'

// Hoja de talonario: cabecera, línea perforada con muescas y cuerpo. Se usa para recetas y tickets.
export function Talon({
  cabecera,
  children,
  pie,
  apagado = false,
}: {
  cabecera: ReactNode
  children: ReactNode
  pie?: ReactNode
  apagado?: boolean
}) {
  return (
    <motion.article
      layout
      transition={{ type: 'spring', stiffness: 300, damping: 34 }}
      className={`relative rounded-2xl ${
        apagado ? 'bg-white/55 ring-1 ring-linea' : 'bg-white shadow-[0_12px_32px_-14px_rgb(15_23_42/0.22)]'
      }`}
    >
      <div className="px-5 pt-5 pb-4 sm:px-6">{cabecera}</div>
      <div className="relative mx-5 border-t-2 border-dashed border-linea sm:mx-6" aria-hidden="true">
        <span className="absolute -top-[11px] -left-[calc(1.25rem+10px)] size-5 rounded-full bg-bruma-clara sm:-left-[calc(1.5rem+10px)]" />
        <span className="absolute -top-[11px] -right-[calc(1.25rem+10px)] size-5 rounded-full bg-bruma-clara sm:-right-[calc(1.5rem+10px)]" />
      </div>
      <div className="px-5 pt-4 pb-5 sm:px-6">{children}</div>
      {pie && <div className="border-t border-linea/70 px-5 py-4 sm:px-6">{pie}</div>}
    </motion.article>
  )
}
