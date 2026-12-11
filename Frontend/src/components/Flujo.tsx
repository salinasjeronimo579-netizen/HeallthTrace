import type { Rol } from '../api/auth'

const PASOS: { rol: Rol; nombre: string; accion: string }[] = [
  { rol: 'medico', nombre: 'Médico', accion: 'prescribe' },
  { rol: 'paciente', nombre: 'Paciente', accion: 'genera el QR' },
  { rol: 'farmacia', nombre: 'Farmacia', accion: 'dispensa' },
]

// Clases literales para que Tailwind las genere
const COLOR: Record<string, { fondo: string; borde: string }> = {
  medico: { fondo: 'bg-medico', borde: 'border-medico' },
  paciente: { fondo: 'bg-paciente', borde: 'border-paciente' },
  farmacia: { fondo: 'bg-farmacia', borde: 'border-farmacia' },
}

// Recorrido de una prescripción. Cada paso lleva el color de su rol. Con "activo", el trazo
// se dibuja tramo a tramo desde Médico hasta el rol del usuario y ese nodo late.
// "claro" es la versión monocroma para fondos teal (login).
export function Flujo({ activo, claro = false, grande = false }: { activo?: Rol; claro?: boolean; grande?: boolean }) {
  const indiceActivo = PASOS.findIndex((p) => p.rol === activo)
  const nodo = grande ? 'size-6' : 'size-4'
  // El centro del primer y último nodo está a 1/6 del ancho desde cada borde
  const centro = grande ? 'top-[11px]' : 'top-[7px]'

  return (
    <ol className="relative grid grid-cols-3" aria-label="Recorrido de una prescripción">
      <span aria-hidden="true" className={`absolute ${centro} right-[16.66%] left-[16.66%] h-0.5`}>
        <span
          className={`absolute inset-0 origin-left rounded-full ${claro ? 'bg-white/45' : 'bg-linea'} ${
            indiceActivo < 0 ? 'animate-[extender_1.4s_var(--ease-salida)_0.5s_both]' : ''
          }`}
        />
        {PASOS.slice(0, Math.max(indiceActivo, 0)).map((paso, i) => (
          <span
            key={paso.rol}
            className={`absolute -top-px h-[3px] w-1/2 origin-left rounded-full ${claro ? 'bg-cian' : COLOR[paso.rol].fondo}`}
            style={{
              left: `${i * 50}%`,
              animation: `extender 0.7s var(--ease-salida) ${0.3 + i * 0.6}s both`,
            }}
          />
        ))}
      </span>
      {PASOS.map((paso, i) => {
        const esActivo = i === indiceActivo
        const color = COLOR[paso.rol]
        const relleno = claro ? (esActivo ? 'border-cian bg-cian' : 'border-white bg-teal') : esActivo ? `${color.borde} ${color.fondo}` : `${color.borde} bg-white`
        return (
          <li
            key={paso.rol}
            aria-current={esActivo ? 'step' : undefined}
            className="relative flex flex-col items-center gap-2 text-center"
          >
            <span className={`relative grid ${nodo} place-items-center`}>
              {esActivo && (
                <span
                  className={`absolute inset-0 animate-[latido_1.8s_ease-out_1.4s_infinite] rounded-full ${claro ? 'bg-cian' : color.fondo}`}
                />
              )}
              <span className={`relative ${nodo} rounded-full border-2 ${relleno}`} />
            </span>
            <span
              className={`${grande ? 'text-base sm:text-lg' : 'text-sm'} font-bold ${claro ? 'text-white' : 'text-pizarra'}`}
            >
              {paso.nombre}
            </span>
            <span
              className={`-mt-1.5 ${grande ? 'text-sm' : 'text-xs'} ${claro ? 'text-white/90' : 'text-pizarra-suave'}`}
            >
              {paso.accion}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
