import { AnimatePresence, motion } from 'motion/react'
import { useState, type FormEvent } from 'react'

import type { Rol } from '../../api/auth'
import { mensajeDeError } from '../../api/cliente'
import { crearUsuario, listarEspecialidades, listarFarmacias, listarTiposDocumento } from '../../api/usuarios'
import { Alerta } from '../../components/ui/Alerta'
import { Boton } from '../../components/ui/Boton'
import { CampoSelector, CampoTexto } from '../../components/ui/Campo'
import { Segmentado } from '../../components/ui/Segmentado'
import { useCarga } from '../../hooks/useCarga'
import { isoDia } from '../../utils/fechas'

const VACIO = {
  nombre: '',
  email: '',
  password: '',
  tipoDocumentoId: '',
  documento: '',
  fechaNacimiento: '',
  telefono: '',
  registroMedico: '',
  especialidadId: '',
  farmaciaId: '',
}
type Datos = typeof VACIO

// Campos obligatorios según el rol (el backend también los valida)
const OBLIGATORIOS: Record<Rol, (keyof Datos)[]> = {
  admin: ['nombre', 'email', 'password'],
  medico: ['nombre', 'email', 'password', 'registroMedico', 'especialidadId'],
  paciente: ['nombre', 'email', 'password', 'tipoDocumentoId', 'documento', 'fechaNacimiento'],
  farmacia: ['nombre', 'email', 'password', 'farmaciaId'],
}

export function FormUsuario({ onCreado }: { onCreado: () => void }) {
  const [rol, setRol] = useState<Rol>('paciente')
  const [datos, setDatos] = useState<Datos>(VACIO)
  const [faltan, setFaltan] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)

  const catalogos = useCarga(
    () => Promise.all([listarTiposDocumento(), listarEspecialidades(), listarFarmacias()]),
    [],
  )
  const [tipos, especialidades, farmacias] = catalogos.datos ?? [[], [], []]

  const campo = (nombre: keyof Datos) => ({
    id: `nuevo-${nombre}`,
    value: datos[nombre],
    onChange: (e: { target: { value: string } }) => setDatos((d) => ({ ...d, [nombre]: e.target.value })),
    error: faltan && OBLIGATORIOS[rol].includes(nombre) && !datos[nombre].trim()
      ? 'Obligatorio.'
      : nombre === 'password' && faltan && datos.password.length < 8
        ? 'Mínimo 8 caracteres.'
        : undefined,
  })

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (OBLIGATORIOS[rol].some((c) => !datos[c].trim()) || datos.password.length < 8) {
      setFaltan(true)
      return
    }
    setGuardando(true)
    setError(null)
    const numero = (v: string) => (v ? Number(v) : undefined)
    const texto = (v: string) => v.trim() || undefined
    try {
      await crearUsuario({
        rol,
        nombre: datos.nombre.trim(),
        email: datos.email.trim(),
        password: datos.password,
        ...(rol === 'paciente' && {
          tipoDocumentoId: numero(datos.tipoDocumentoId),
          documento: texto(datos.documento),
          fechaNacimiento: texto(datos.fechaNacimiento),
          telefono: texto(datos.telefono),
        }),
        ...(rol === 'medico' && {
          registroMedico: texto(datos.registroMedico),
          especialidadId: numero(datos.especialidadId),
        }),
        ...(rol === 'farmacia' && { farmaciaId: texto(datos.farmaciaId) }),
      })
      setDatos(VACIO)
      setFaltan(false)
      onCreado()
    } catch (err) {
      setError(mensajeDeError(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold tracking-[-0.02em]">Nuevo usuario</h2>
        <Segmentado<Rol>
          etiqueta="Rol del nuevo usuario"
          valor={rol}
          onCambiar={(r) => {
            setRol(r)
            setFaltan(false)
          }}
          opciones={[
            { valor: 'paciente', etiqueta: 'Paciente' },
            { valor: 'medico', etiqueta: 'Médico' },
            { valor: 'farmacia', etiqueta: 'Farmacia' },
            { valor: 'admin', etiqueta: 'Admin' },
          ]}
        />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <CampoTexto etiqueta="Nombre completo" autoComplete="off" {...campo('nombre')} />
        <CampoTexto etiqueta="Correo" type="email" autoComplete="off" {...campo('email')} />
        <CampoTexto etiqueta="Contraseña inicial" type="text" autoComplete="new-password" ayuda="Mínimo 8 caracteres. Compártela con la persona." {...campo('password')} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={rol}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          {rol === 'paciente' && (
            <div className="mt-4 grid gap-4 md:grid-cols-4">
              <CampoSelector etiqueta="Tipo de documento" {...campo('tipoDocumentoId')}>
                <option value="">Elige…</option>
                {tipos.map((t) => (
                  <option key={t.id} value={t.id}>{t.codigo} · {t.nombre}</option>
                ))}
              </CampoSelector>
              <CampoTexto etiqueta="Número de documento" inputMode="numeric" {...campo('documento')} />
              <CampoTexto etiqueta="Fecha de nacimiento" type="date" max={isoDia(new Date())} {...campo('fechaNacimiento')} />
              <CampoTexto etiqueta="Teléfono (opcional)" type="tel" {...campo('telefono')} />
            </div>
          )}
          {rol === 'medico' && (
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <CampoTexto etiqueta="Registro médico" {...campo('registroMedico')} />
              <CampoSelector etiqueta="Especialidad" {...campo('especialidadId')}>
                <option value="">Elige…</option>
                {especialidades.map((e) => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </CampoSelector>
            </div>
          )}
          {rol === 'farmacia' && (
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <CampoSelector etiqueta="Farmacia" {...campo('farmaciaId')}>
                <option value="">Elige…</option>
                {farmacias.map((f) => (
                  <option key={f.id} value={f.id}>{f.nombre}</option>
                ))}
              </CampoSelector>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {(error || catalogos.error) && (
        <div className="mt-5">
          <Alerta>{error ?? catalogos.error}</Alerta>
        </div>
      )}

      <Boton type="submit" cargando={guardando} className="mt-6">
        Crear usuario
      </Boton>
    </form>
  )
}
