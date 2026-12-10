import type { Rol } from '../api'
import { Flujo } from '../components/Flujo'
import { IconoSalir } from '../components/Iconos'
import { Logo } from '../components/Logo'
import { useContext } from '../sesion'

const ROLES: Record<Rol, { nombre: string; descripcion: string }> = {
  admin: {
    nombre: 'Administrador',
    descripcion: 'Gestionas usuarios, farmacias y catálogos. Por privacidad, no ves datos clínicos.',
  },
  medico: {
    nombre: 'Médico',
    descripcion: 'Registras entradas clínicas y emites las prescripciones de tus pacientes.',
  },
  paciente: {
    nombre: 'Paciente',
    descripcion: 'Consultas tu historial y generas el QR para retirar tus medicamentos.',
  },
  farmacia: {
    nombre: 'Empleado de farmacia',
    descripcion: 'Escaneas el QR y registras la entrega, sin ver el historial ni el diagnóstico.',
  },
}

const formatoFecha = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' })

export function Inicio() {
  const { usuario, expira, cerrarSesion } = useContext()
  if (!usuario) {
    return null
  }
  const rol = ROLES[usuario.rol]

  return (
    <div className="min-h-dvh">
      <header className="border-b border-linea bg-white/70 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Logo />
          <button
            type="button"
            onClick={cerrarSesion}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-pizarra-suave transition duration-150 hover:bg-bruma hover:text-teal active:scale-95"
          >
            <IconoSalir className="size-[18px]" />
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
        <section className="entrar">
          <h1 className="text-4xl leading-tight font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
            Hola, {usuario.nombre}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-2.5 text-lg text-pizarra-suave">
            Entraste como
            <span className="inline-flex items-center gap-2 rounded-full bg-teal px-3.5 py-1 text-base font-bold text-white">
              <span className="size-2 rounded-full bg-cian-claro" aria-hidden="true" />
              {rol.nombre}
            </span>
          </p>
          <p className="mt-4 max-w-[60ch] text-pretty text-pizarra-suave">{rol.descripcion}</p>
        </section>

        <section
          className="entrar mt-12 rounded-2xl border border-linea bg-white px-6 pt-8 pb-7 sm:px-10"
          style={{ animationDelay: '0.15s' }}
        >
          <h2 className="text-lg font-bold">
            {usuario.rol === 'admin' ? 'El recorrido que supervisas' : 'Tu lugar en el recorrido'}
          </h2>
          <p className="mt-1 text-sm text-pizarra-suave">
            Cada prescripción pasa por estos tres pasos y se dispensa una sola vez.
          </p>
          <div className="mt-8">
            <Flujo activo={usuario.rol} />
          </div>
        </section>

        <section className="entrar mt-6" style={{ animationDelay: '0.3s' }}>
          <h2 className="sr-only">Datos de la sesión</h2>
          <dl className="grid gap-x-10 gap-y-5 rounded-2xl bg-bruma px-6 py-6 sm:grid-cols-2 sm:px-10">
            <Dato etiqueta="Correo" valor={usuario.email} />
            <Dato etiqueta="Rol" valor={rol.nombre} />
            <Dato etiqueta="La sesión vence" valor={expira ? formatoFecha.format(expira) : '—'} />
            <Dato etiqueta="Estado de la cuenta" valor={usuario.activo ? 'Activa' : 'Inactiva'} />
          </dl>
        </section>
      </main>
    </div>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-pizarra-suave">{etiqueta}</dt>
      <dd className="mt-0.5 truncate font-semibold tabular-nums" title={valor}>
        {valor}
      </dd>
    </div>
  )
}
