import { AnimatePresence, motion } from 'motion/react'
import { useState, type FormEvent } from 'react'

import type { Rol, Usuario } from '../../api/auth'
import { mensajeDeError } from '../../api/cliente'
import { actualizarUsuario, cambiarEstadoUsuario, listarUsuarios } from '../../api/usuarios'
import { IconoBuscar, IconoCerrar, IconoLapiz, IconoMas } from '../../components/Iconos'
import { Alerta } from '../../components/ui/Alerta'
import { Boton } from '../../components/ui/Boton'
import { CampoTexto } from '../../components/ui/Campo'
import { Encabezado } from '../../components/ui/Encabezado'
import { Esqueleto } from '../../components/ui/Esqueleto'
import { Interruptor } from '../../components/ui/Interruptor'
import { useCarga } from '../../hooks/useCarga'
import { useContext } from '../../sesion'
import { FormUsuario } from './FormUsuario'

// Un carril por rol, en el orden del recorrido de una receta
const CARRILES: { rol: Rol; titulo: string }[] = [
  { rol: 'medico', titulo: 'Médicos' },
  { rol: 'paciente', titulo: 'Pacientes' },
  { rol: 'farmacia', titulo: 'Farmacias' },
  { rol: 'admin', titulo: 'Administradores' },
]

export function Usuarios() {
  const { usuario: yo } = useContext()
  const { datos, error, cargando, recargar } = useCarga(listarUsuarios, [])
  const [creando, setCreando] = useState(false)
  const [filtro, setFiltro] = useState('')
  // Cambios hechos aquí (estado, edición) sin esperar a recargar toda la lista
  const [cambios, setCambios] = useState<Record<string, Usuario>>({})
  const [errorFila, setErrorFila] = useState<string | null>(null)

  const texto = filtro.trim().toLowerCase()
  const usuarios = (datos ?? [])
    .map((u) => cambios[u.id] ?? u)
    .filter((u) => !texto || u.nombre.toLowerCase().includes(texto) || u.email.toLowerCase().includes(texto))

  async function cambiarEstado(usuario: Usuario, activo: boolean) {
    setErrorFila(null)
    setCambios((c) => ({ ...c, [usuario.id]: { ...usuario, activo } }))
    try {
      const actualizado = await cambiarEstadoUsuario(usuario.id, activo)
      setCambios((c) => ({ ...c, [usuario.id]: actualizado }))
    } catch (err) {
      setCambios((c) => ({ ...c, [usuario.id]: usuario }))
      setErrorFila(mensajeDeError(err))
    }
  }

  return (
    <>
      <Encabezado
        titulo="Usuarios"
        descripcion="Cada carril es un rol. Desactivar una cuenta le quita el acceso sin borrar su información."
        acciones={
          <Boton
            icono={creando ? <IconoCerrar className="size-5" /> : <IconoMas className="size-5" />}
            variante={creando ? 'secundario' : 'primario'}
            onClick={() => setCreando((c) => !c)} aria-expanded={creando}>
            {creando ? 'Cerrar formulario' : 'Nuevo usuario'}
          </Boton>
        }
      />

      <AnimatePresence initial={false}>
        {creando && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-8 rounded-2xl bg-white p-6 shadow-[0_12px_32px_-14px_rgb(15_23_42/0.22)] sm:p-8">
              <FormUsuario
                onCreado={() => {
                  setCreando(false)
                  setCambios({})
                  recargar()
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <label className="relative mt-10 block max-w-sm">
        <span className="sr-only">Filtrar usuarios</span>
        <IconoBuscar className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-pizarra-suave" />
        <input
          type="search"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          placeholder="Filtrar por nombre o correo"
          className="h-11 w-full rounded-xl border border-linea bg-white pr-4 pl-11 outline-none placeholder:text-pizarra-suave/85 hover:border-teal/60 focus:border-cian"
        />
      </label>

      <div className="mt-6">
        {error && <Alerta>{error}</Alerta>}
        {errorFila && <Alerta>{errorFila}</Alerta>}
        {cargando && !datos && <Esqueleto filas={4} />}
      </div>

      {datos && (
        <div className="mt-4 grid gap-x-8 gap-y-12 md:grid-cols-2 xl:grid-cols-4">
          {CARRILES.map((carril, i) => {
            const delCarril = usuarios.filter((u) => u.rol === carril.rol)
            return (
              <section key={carril.rol} aria-labelledby={`carril-${carril.rol}`}>
                <div className="flex items-baseline justify-between">
                  <h2 id={`carril-${carril.rol}`} className="text-lg font-bold">
                    {carril.titulo}
                  </h2>
                  <span className="text-sm text-pizarra-suave tabular-nums">{delCarril.length}</span>
                </div>
                <div className="relative mt-3 h-0.5 rounded-full bg-linea" aria-hidden="true">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.1 + i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 origin-left rounded-full bg-teal"
                  />
                  <span className="absolute -top-[3px] -right-1 size-2 rounded-full bg-teal" />
                </div>
                <ul className="mt-2">
                  <AnimatePresence initial={false}>
                    {delCarril.map((u) => (
                      <FilaUsuario
                        key={u.id}
                        usuario={u}
                        esYo={u.id === yo?.id}
                        onEstado={(activo) => cambiarEstado(u, activo)}
                        onEditado={(actualizado) => setCambios((c) => ({ ...c, [u.id]: actualizado }))}
                      />
                    ))}
                  </AnimatePresence>
                  {delCarril.length === 0 && (
                    <li className="py-4 text-sm text-pizarra-suave">{texto ? 'Nadie coincide.' : 'Sin cuentas todavía.'}</li>
                  )}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}

function FilaUsuario({
  usuario,
  esYo,
  onEstado,
  onEditado,
}: {
  usuario: Usuario
  esYo: boolean
  onEstado: (activo: boolean) => void
  onEditado: (u: Usuario) => void
}) {
  const [editando, setEditando] = useState(false)
  const [datos, setDatos] = useState({ nombre: usuario.nombre, email: usuario.email })
  const [error, setError] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)

  async function guardar(e: FormEvent) {
    e.preventDefault()
    if (!datos.nombre.trim() || !datos.email.trim()) {
      setError('Nombre y correo son obligatorios.')
      return
    }
    setGuardando(true)
    setError(null)
    try {
      onEditado(await actualizarUsuario(usuario.id, { nombre: datos.nombre.trim(), email: datos.email.trim() }))
      setEditando(false)
    } catch (err) {
      setError(mensajeDeError(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <motion.li layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-linea/70 py-3.5 last:border-b-0">
      {editando ? (
        <form onSubmit={guardar} noValidate className="flex flex-col gap-3">
          <CampoTexto id={`nombre-${usuario.id}`} etiqueta="Nombre" value={datos.nombre} onChange={(e) => setDatos((d) => ({ ...d, nombre: e.target.value }))} />
          <CampoTexto id={`email-${usuario.id}`} etiqueta="Correo" type="email" value={datos.email} onChange={(e) => setDatos((d) => ({ ...d, email: e.target.value }))} />
          {error && <Alerta>{error}</Alerta>}
          <div className="flex gap-2">
            <Boton type="submit" tamano="chico" cargando={guardando}>Guardar</Boton>
            <Boton tamano="chico" variante="fantasma" onClick={() => setEditando(false)}>Cancelar</Boton>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3">
          <div className="min-w-0">
            <p className="truncate font-semibold">
              {usuario.nombre}
              {esYo && <span className="ml-1.5 text-xs font-bold text-cian">tú</span>}
              {!usuario.activo && <span className="ml-1.5 text-xs font-bold text-pizarra-suave">inactiva</span>}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditando(true)}
            aria-label={`Editar a ${usuario.nombre}`}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-pizarra-suave hover:bg-bruma hover:text-teal"
          >
            <IconoLapiz className="size-4" />
          </button>
          <Interruptor
            activo={usuario.activo}
            disabled={esYo}
            etiqueta={`${usuario.activo ? 'Desactivar' : 'Activar'} la cuenta de ${usuario.nombre}`}
            onCambiar={onEstado}
          />
          <p className="col-span-3 text-sm [overflow-wrap:anywhere] text-pizarra-suave">{usuario.email}</p>
        </div>
      )}
    </motion.li>
  )
}
