import type { ReactNode } from 'react'

import type { Prescripcion } from '../api/prescripciones'
import { diasHasta, formatoCorto, formatoLargo, vidaRestante } from '../utils/fechas'
import { IconoReceta } from './Iconos'
import { Talon } from './Talon'

const ESTADOS = {
  activa: { texto: 'Activa', clase: 'bg-teal text-white' },
  dispensada: { texto: 'Entregada', clase: 'bg-pizarra text-white' },
  vencida: { texto: 'Vencida', clase: 'bg-linea text-pizarra-suave' },
}

// Una receta como hoja de talonario, con una barra de vida que se acorta hasta vencer (RN-04: 30 días)
export function Receta({ receta, children }: { receta: Prescripcion; children?: ReactNode }) {
  const estado = ESTADOS[receta.estado]
  return (
    <Talon
      apagado={receta.estado !== 'activa'}
      cabecera={
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-bruma text-teal">
              <IconoReceta className="size-5" />
            </span>
            <div>
              <h3 className="font-bold">Receta del {formatoLargo(receta.createdAt)}</h3>
              <p className="text-sm text-pizarra-suave">
                {receta.items.length} {receta.items.length === 1 ? 'medicamento' : 'medicamentos'}
              </p>
            </div>
          </div>
          <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${estado.clase}`}>{estado.texto}</span>
        </div>
      }
      pie={children}
    >
      <ul className="flex flex-col gap-4">
        {receta.items.map((item, i) => (
          <li key={i} className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-bold">
                {item.medicamento.nombre}{' '}
                <span className="font-medium text-pizarra-suave">
                  {item.medicamento.concentracion} · {item.medicamento.presentacion}
                </span>
              </p>
              <p className="mt-0.5 text-sm text-pizarra-suave">
                {item.dosis}, {item.frecuencia}, durante {item.duracion}
              </p>
            </div>
            <p className="shrink-0 text-lg font-extrabold tabular-nums">
              <span className="text-sm font-semibold text-pizarra-suave">×</span>
              {item.cantidad}
            </p>
          </li>
        ))}
      </ul>
      <VidaReceta receta={receta} />
    </Talon>
  )
}

function VidaReceta({ receta }: { receta: Prescripcion }) {
  const vida = receta.estado === 'activa' ? vidaRestante(receta.createdAt, receta.venceEn) : 0
  const dias = diasHasta(receta.venceEn)
  const texto =
    receta.estado === 'dispensada'
      ? 'Ya se entregó en la farmacia.'
      : receta.estado === 'vencida'
        ? `Venció el ${formatoCorto(receta.venceEn)}.`
        : `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}, el ${formatoCorto(receta.venceEn)}.`

  return (
    <div className="mt-5">
      <div className="relative h-0.5 rounded-full bg-linea" aria-hidden="true">
        <span
          className="absolute inset-y-0 left-0 origin-left animate-[extender_1s_var(--ease-salida)_0.2s_both] rounded-full bg-cian"
          style={{ width: `${vida * 100}%` }}
        />
        {vida > 0 && (
          <span
            className="absolute -top-[3px] size-2 -translate-x-1/2 rounded-full bg-cian"
            style={{ left: `${vida * 100}%` }}
          />
        )}
      </div>
      <p className="mt-2 text-sm text-pizarra-suave">{texto}</p>
    </div>
  )
}
