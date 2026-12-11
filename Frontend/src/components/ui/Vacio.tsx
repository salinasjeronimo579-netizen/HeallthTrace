import type { ReactNode } from 'react'

// Estado vacío: un trazo con punto que termina en el mensaje. Explica qué falta y cómo llegar ahí.
export function Vacio({ titulo, children, accion }: { titulo: string; children?: ReactNode; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 py-10">
      <svg aria-hidden="true" viewBox="0 0 120 24" className="h-6 w-28 text-linea">
        <path
          d="M2 12h96"
          stroke="currentColor"
          strokeWidth="2"
          pathLength={1}
          className="animate-[trazar_1s_var(--ease-salida)_both] [stroke-dasharray:1]"
        />
        <circle cx="108" cy="12" r="6" className="fill-cian" />
      </svg>
      <p className="text-lg font-bold">{titulo}</p>
      {children && <p className="max-w-[52ch] text-pizarra-suave">{children}</p>}
      {accion}
    </div>
  )
}
