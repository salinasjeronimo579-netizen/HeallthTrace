import type { Rol } from '../api'

const PASOS: { rol: Rol; nombre: string; accion: string }[] = [
  { rol: 'medico', nombre: 'Médico', accion: 'prescribe' },
  { rol: 'paciente', nombre: 'Paciente', accion: 'genera el QR' },
  { rol: 'farmacia', nombre: 'Farmacia', accion: 'dispensa' },
]

// Recorrido de una prescripción. Si se pasa "activo", ese nodo late para ubicar al usuario.
export function Flujo({ activo, claro = false }: { activo?: Rol; claro?: boolean }) {
  return (
    <ol className="relative grid grid-cols-3" aria-label="Recorrido de una prescripción">
      <span
        aria-hidden="true"
        className={`absolute top-[7px] right-[16.66%] left-[16.66%] h-0.5 origin-left animate-[extender_1.2s_var(--ease-salida)_0.4s_both] ${
          claro ? 'bg-white/40' : 'bg-linea'
        }`}
      />
      {PASOS.map((paso, i) => {
        const esActivo = paso.rol === activo
        return (
          <li
            key={paso.rol}
            aria-current={esActivo ? 'step' : undefined}
            className="entrar relative flex flex-col items-center gap-2 text-center"
            style={{ animationDelay: `${0.5 + i * 0.15}s` }}
          >
            <span className="relative grid size-4 place-items-center">
              {esActivo && (
                <span className="absolute inset-0 animate-[latido_1.8s_ease-out_infinite] rounded-full bg-cian" />
              )}
              <span
                className={`relative size-4 rounded-full border-2 ${
                  esActivo
                    ? 'border-cian bg-cian'
                    : claro
                      ? 'border-white bg-teal'
                      : 'border-teal bg-bruma-clara'
                }`}
              />
            </span>
            <span className={`text-sm font-bold ${claro ? 'text-white' : 'text-pizarra'}`}>{paso.nombre}</span>
            <span className={`-mt-1.5 text-xs ${claro ? 'text-white/75' : 'text-pizarra-suave'}`}>
              {paso.accion}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
