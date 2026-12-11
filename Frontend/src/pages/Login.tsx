import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

import { mensajeDeError } from '../api/cliente'
import { Flujo } from '../components/Flujo'
import { IconoOjo, IconoOjoCerrado } from '../components/Iconos'
import { Logo, Simbolo } from '../components/Logo'
import { Alerta } from '../components/ui/Alerta'
import { Boton } from '../components/ui/Boton'
import { CampoTexto } from '../components/ui/Campo'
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
      setError({ mensaje: mensajeDeError(err), intento })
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
            <CampoTexto
              id="email"
              etiqueta="Correo electrónico"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="nombre@correo.com"
              value={email}
              invalido={!!error}
              onChange={(e) => {
                setEmail(e.target.value)
                setError(null)
              }}
            />
            <CampoTexto
              id="password"
              etiqueta="Contraseña"
              type={verPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              invalido={!!error}
              onChange={(e) => {
                setPassword(e.target.value)
                setError(null)
              }}
              accesorio={
                <button
                  type="button"
                  onClick={() => setVerPassword((v) => !v)}
                  aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={verPassword}
                  className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-pizarra-suave transition duration-150 hover:bg-bruma hover:text-teal active:scale-90"
                >
                  {verPassword ? <IconoOjoCerrado /> : <IconoOjo />}
                </button>
              }
            />
          </div>

          {error && (
            <div key={error.intento} className="mt-5">
              <Alerta>{error.mensaje}</Alerta>
            </div>
          )}

          <Boton type="submit" cargando={cargando} className="mt-7 w-full">
            {cargando ? 'Verificando…' : 'Ingresar'}
          </Boton>
        </form>
      </section>
    </main>
  )
}
