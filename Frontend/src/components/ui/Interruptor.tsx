import { motion } from 'motion/react'

export function Interruptor({
  activo,
  onCambiar,
  etiqueta,
  disabled,
}: {
  activo: boolean
  onCambiar: (activo: boolean) => void
  etiqueta: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      disabled={disabled}
      onClick={() => onCambiar(!activo)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-200 disabled:opacity-60 ${
        activo ? 'justify-end bg-teal' : 'justify-start bg-linea'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 700, damping: 35 }}
        className="size-5 rounded-full bg-white shadow-[0_1px_3px_rgb(15_23_42/0.25)]"
      />
    </button>
  )
}
