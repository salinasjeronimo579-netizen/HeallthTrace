import { motion } from 'motion/react'
import { useId } from 'react'

// Selector de opciones excluyentes con una píldora que se desliza a la opción activa
export function Segmentado<T extends string>({
  opciones,
  valor,
  onCambiar,
  etiqueta,
}: {
  opciones: { valor: T; etiqueta: string }[]
  valor: T
  onCambiar: (valor: T) => void
  etiqueta: string
}) {
  const grupo = useId()
  return (
    <div role="radiogroup" aria-label={etiqueta} className="inline-flex flex-wrap gap-1 rounded-xl bg-bruma p-1">
      {opciones.map((opcion) => {
        const activa = opcion.valor === valor
        return (
          <button
            key={opcion.valor}
            type="button"
            role="radio"
            aria-checked={activa}
            onClick={() => onCambiar(opcion.valor)}
            className={`relative h-9 rounded-lg px-3.5 text-sm font-semibold transition-colors duration-150 ${
              activa ? 'text-white' : 'text-pizarra-suave hover:text-teal'
            }`}
          >
            {activa && (
              <motion.span
                layoutId={`segmento-${grupo}`}
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                className="absolute inset-0 rounded-lg bg-teal"
              />
            )}
            <span className="relative">{opcion.etiqueta}</span>
          </button>
        )
      })}
    </div>
  )
}
