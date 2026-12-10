import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router'

import { ApiError } from '../api'
import { Flujo } from '../components/Flujo'
import { IconoAlerta, IconoOjo, IconoOjoCerrado } from '../components/Iconos'
import { Logo, Simbolo } from '../components/Logo'
import { useContext } from '../sesion'

export function Login() {
  const { iniciarSesion } = useContext()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [verPassword, setVerPassword] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<{ mensaje: string; intento: number } | null>(null)

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const intento = Date.now()
    if (!email.trim() || !password) {
      setError({ mensaje: 'Escribe tu correo y tu contraseña.', intento })
      return
    }

    setCargando(true)
    setError(null)
    try {
      await iniciarSesion(email.trim(), password)
      navigate('/', { replace: true })
    } catch (err) {
      const mensaje = err instanceof ApiError ? err.message : 'Algo salió mal. Inténtalo de nuevo.'
      setError({ mensaje, intento })
      setCargando(false)
    }
  }

  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-12 lg:grid-rows-1">
      <aside className="relative flex flex-col gap-8 overflow-hidden bg-teal px-6 pt-8 pb-10 text-white sm:px-10 lg:col-span-5 lg:justify-between lg:p-12">
        <div className="hidden lg:block">
          <Logo claro />
        </div>

        <div className="flex items-center gap-4 lg:flex-col lg:items-start lg:gap-10">
          <Simbolo animado claro className="size-24 shrink-0 lg:size-[min(340px,32vh)]" />
          <div>
            <p className="text-2xl font-extrabold tracking-[-0.03em] lg:hidden">
              Health<span className="text-teal-claro">Trace</span>
            </p>
            <p className="max-w-[26ch] text-base text-white/85 lg:text-xl lg:leading-snug lg:font-semibold lg:text-white">
              Historia clínica y prescripción digital, trazable de la consulta a la farmacia.
            </p>
          </div>
        </div>

        <div className="hidden lg:block">
          <Flujo claro />
        </div>
      </aside>

      <section className="flex items-start px-6 py-10 sm:px-10 lg:col-span-7 lg:px-[10%] lg:pt-[24vh]">
        <form onSubmit={enviar} noValidate className="entrar w-full max-w-[380px]">
          <h1 className="text-[2rem] leading-tight font-extrabold tracking-[-0.03em]">Inicia sesión</h1>
          <p className="mt-2 text-pizarra-suave">Usa el correo y la contraseña que te asignó el administrador.</p>

          <div className="mt-8 flex flex-col gap-5">
            <Campo id="email" etiqueta="Correo electrónico" invalido={!!error}>
              <input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="nombre@correo.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError(null)
                }}
                aria-invalid={!!error}
                aria-describedby={error ? 'error-login' : undefined}
                className={claseInput(!!error)}
              />
            </Campo>

            <Campo id="password" etiqueta="Contraseña" invalido={!!error}>
              <input
                id="password"
                type={verPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError(null)
                }}
                aria-invalid={!!error}
                aria-describedby={error ? 'error-login' : undefined}
                className={`${claseInput(!!error)} pr-12`}
              />
              <button
                type="button"
                onClick={() => setVerPassword((v) => !v)}
                aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={verPassword}
                className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-pizarra-suave transition duration-150 hover:bg-bruma hover:text-teal active:scale-90"
              >
                {verPassword ? <IconoOjoCerrado /> : <IconoOjo />}
              </button>
            </Campo>
          </div>

          {error && (
            <p
              key={error.intento}
              id="error-login"
              role="alert"
              className="entrar mt-5 flex items-start gap-2.5 rounded-xl border border-error/25 bg-error-fondo px-4 py-3 text-sm font-medium text-error"
            >
              <IconoAlerta className="mt-px size-5 shrink-0" />
              {error.mensaje}
            </p>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="relative mt-7 h-12 w-full overflow-hidden rounded-xl bg-teal font-bold text-white shadow-[0_6px_16px_-6px_rgb(13_115_119/0.55)] transition duration-150 ease-out hover:bg-teal-hondo active:scale-[0.97] active:shadow-[0_2px_6px_-2px_rgb(13_115_119/0.5)] disabled:cursor-progress disabled:bg-teal-hondo"
          >
            {cargando ? 'Verificando…' : 'Ingresar'}
            {cargando && (
              // Un trazo corto recorre el borde del botón mientras responde la API
              <svg aria-hidden="true" className="pointer-events-none absolute inset-[1.5px] overflow-visible">
                <rect
                  width="100%"
                  height="100%"
                  rx="10.5"
                  pathLength={1}
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                  className="animate-[trazar_1.4s_linear_infinite] stroke-cian-claro [stroke-dasharray:0.16_0.84]"
                />
              </svg>
            )}
          </button>
        </form>
      </section>
    </main>
  )
}

function claseInput(invalido: boolean) {
  return `peer h-12 w-full rounded-xl border bg-white px-4 text-base text-pizarra placeholder:text-pizarra-suave/85 transition-colors duration-150 outline-none hover:border-teal/60 focus:border-cian ${
    invalido ? 'border-error/60' : 'border-linea'
  }`
}

// Etiqueta + campo. Al enfocar, un trazo cian con punto final recorre el borde inferior.
function Campo({
  id,
  etiqueta,
  invalido,
  children,
}: {
  id: string
  etiqueta: string
  invalido: boolean
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={`text-sm font-semibold ${invalido ? 'text-error' : 'text-pizarra'}`}>
        {etiqueta}
      </label>
      <div className="relative">
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-0 left-4 h-0.5 origin-left scale-x-0 rounded-full bg-cian transition-transform duration-300 ease-[var(--ease-salida)] peer-focus:scale-x-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 -bottom-[3px] size-2 scale-0 rounded-full bg-cian transition-transform delay-200 duration-200 ease-[var(--ease-salida)] peer-focus:scale-100"
        />
      </div>
    </div>
  )
}
