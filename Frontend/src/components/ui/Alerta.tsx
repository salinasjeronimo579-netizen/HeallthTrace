import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { IconoAlerta, IconoCheck } from '../Iconos'

const TONOS = {
  error: 'border-error/25 bg-error-fondo text-error',
  exito: 'border-teal/25 bg-bruma text-teal-hondo',
}

export function Alerta({ tono = 'error', children }: { tono?: keyof typeof TONOS; children: ReactNode }) {
  return (
    <motion.p
      role={tono === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${TONOS[tono]}`}
    >
      {tono === 'error' ? (
        <IconoAlerta className="mt-px size-5 shrink-0" />
      ) : (
        <IconoCheck className="mt-px size-5 shrink-0" />
      )}
      <span>{children}</span>
    </motion.p>
  )
}
