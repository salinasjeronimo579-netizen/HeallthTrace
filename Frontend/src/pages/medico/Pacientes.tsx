import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'

import { buscarPacientes, type Paciente } from '../../api/usuarios'
import { IconoBuscar, IconoFlecha } from '../../components/Iconos'
import { Alerta } from '../../components/ui/Alerta'
import { Encabezado } from '../../components/ui/Encabezado'
import { Esqueleto } from '../../components/ui/Esqueleto'
import { Vacio } from '../../components/ui/Vacio'
import { useCarga, useDiferido } from '../../hooks/useCarga'
import { edad } from '../../utils/fechas'
import { recordarPaciente } from './pacienteGuardado'

export function Pacientes() {
  const [texto, setTexto] = useState('')
  const q = useDiferido(texto.trim())
  const { datos, error, cargando } = useCarga(() => (q ? buscarPacientes(q) : Promise.resolve([])), [q])

  return (
    <>
      <Encabezado
        titulo="Pacientes"
        descripcion="Busca por nombre o número de documento para abrir su historia clínica."
      />

      <label className="group relative mt-8 block">
        <span className="sr-only">Buscar paciente</span>
        <IconoBuscar className="pointer-events-none absolute top-1/2 left-5 size-6 -translate-y-1/2 text-pizarra-suave transition-colors group-focus-within:text-cian" />
        <input
          type="search"
          autoFocus
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Ana Pérez o 1020304050"
          className="peer h-16 w-full rounded-2xl border border-linea bg-white pr-5 pl-14 text-xl font-semibold text-pizarra transition-colors outline-none placeholder:font-normal placeholder:text-pizarra-suave/85 hover:border-teal/60 focus:border-cian"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-6 bottom-0 left-6 h-0.5 origin-left scale-x-0 rounded-full bg-cian transition-transform duration-300 ease-[var(--ease-salida)] peer-focus:scale-x-100"
        />
      </label>

      <div className="mt-6" aria-live="polite">
        {error && <Alerta>{error}</Alerta>}
        {!q && (
          <Vacio titulo="Empieza escribiendo">
            Escribe al menos parte del nombre o del documento. Los resultados aparecen mientras escribes.
          </Vacio>
        )}
        {q && cargando && !datos?.length && <Esqueleto filas={3} />}
        {q && !cargando && datos?.length === 0 && (
          <Vacio titulo={`Nadie coincide con «${q}»`}>
            Revisa la ortografía o prueba con el número de documento. Si es un paciente nuevo, pide al administrador que
            cree su cuenta.
          </Vacio>
        )}
        {q && !!datos?.length && (
          <ul>
            <AnimatePresence initial={false}>
              {datos.map((paciente, i) => (
                <FilaPaciente key={paciente.id} paciente={paciente} indice={i} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </>
  )
}

function FilaPaciente({ paciente, indice }: { paciente: Paciente; indice: number }) {
  const iniciales = paciente.nombre
    .split(' ')
    .filter((p) => !p.endsWith('.'))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ delay: Math.min(indice, 8) * 0.04, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        to={`/pacientes/${paciente.id}`}
        onClick={() => recordarPaciente(paciente)}
        className="group relative flex items-center gap-4 rounded-2xl px-3 py-4 transition-colors duration-150 hover:bg-white sm:px-4"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-teal text-base font-bold text-white">
          {iniciales}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-lg font-bold">{paciente.nombre}</span>
          <span className="block text-sm text-pizarra-suave tabular-nums">
            {paciente.tipoDocumento} {paciente.documento} · {edad(paciente.fechaNacimiento)} años
          </span>
        </span>
        <IconoFlecha className="size-6 shrink-0 text-pizarra-suave transition-transform duration-200 ease-[var(--ease-salida)] group-hover:translate-x-1.5 group-hover:text-teal" />
        <span
          aria-hidden="true"
          className="absolute right-4 bottom-0 left-[4.5rem] h-px bg-linea transition-colors group-hover:bg-transparent"
        />
      </Link>
    </motion.li>
  )
}
