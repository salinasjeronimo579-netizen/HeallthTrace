import type { Rol } from '../api/auth'

const PASOS: { rol: Rol; nombre: string; accion: string }[] = [
  { rol: 'medico', nombre: 'Médico', accion: 'prescribe' },
  { rol: 'paciente', nombre: 'Paciente', accion: 'genera el QR' },
  { rol: 'farmacia', nombre: 'Farmacia', accion: 'dispensa' },
]

// Recorrido de una prescripción. Con "activo", un trazo cian se dibuja desde Médico
// hasta el rol del usuario y ese nodo late. Sin "activo", la línea completa se dibuja una vez.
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
        {indiceActivo > 0 && (
          <span
            className="absolute -top-px left-0 h-[3px] origin-left animate-[extender_1.2s_var(--ease-salida)_0.3s_both] rounded-full bg-cian"
            style={{ width: `${indiceActivo * 50}%` }}
          />
        )}
      </span>
      {PASOS.map((paso, i) => {
        const esActivo = i === indiceActivo
        const recorrido = indiceActivo >= 0 && i < indiceActivo
        return (
          <li
            key={paso.rol}
            aria-current={esActivo ? 'step' : undefined}
            className="relative flex flex-col items-center gap-2 text-center"
          >
            <span className={`relative grid ${nodo} place-items-center`}>
              {esActivo && (
                <span className="absolute inset-0 animate-[latido_1.8s_ease-out_1.4s_infinite] rounded-full bg-cian" />
              )}
              <span
                className={`relative ${nodo} rounded-full border-2 ${
                  esActivo
                    ? 'border-cian bg-cian'
                    : recorrido
                      ? 'border-cian bg-white'
                      : claro
                        ? 'border-white bg-teal'
                        : 'border-teal bg-bruma-clara'
                }`}
              />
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
