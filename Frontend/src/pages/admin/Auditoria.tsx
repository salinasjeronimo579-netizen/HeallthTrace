import { motion } from 'motion/react'
import { useState } from 'react'

import { listarAuditoria, type FiltrosAuditoria, type RegistroAuditoria } from '../../api/auditoria'
import { listarUsuarios } from '../../api/usuarios'
import { Alerta } from '../../components/ui/Alerta'
import { CampoSelector, CampoTexto } from '../../components/ui/Campo'
import { Encabezado } from '../../components/ui/Encabezado'
import { Esqueleto } from '../../components/ui/Esqueleto'
import { Vacio } from '../../components/ui/Vacio'
import { useCarga } from '../../hooks/useCarga'
import { formatoHora, formatoLargo, isoDia } from '../../utils/fechas'

// Cómo se lee cada acción y de qué color es su punto
const ACCIONES: Record<string, { texto: string; punto: string }> = {
  LOGIN: { texto: 'inició sesión', punto: 'bg-teal' },
  LOGIN_FALLIDO: { texto: 'Intento de inicio de sesión fallido', punto: 'bg-error' },
  CREAR_USUARIO: { texto: 'creó un usuario', punto: 'bg-cian' },
  ACTUALIZAR_USUARIO: { texto: 'editó un usuario', punto: 'bg-cian' },
  ACTIVAR_USUARIO: { texto: 'activó una cuenta', punto: 'bg-cian' },
  DESACTIVAR_USUARIO: { texto: 'desactivó una cuenta', punto: 'bg-pizarra-suave' },
  CREAR_ENTRADA: { texto: 'registró una entrada clínica', punto: 'bg-teal' },
  CREAR_PRESCRIPCION: { texto: 'emitió una receta', punto: 'bg-teal' },
  GENERAR_QR: { texto: 'generó un código QR', punto: 'bg-cian' },
  DISPENSAR: { texto: 'entregó una receta', punto: 'bg-teal-hondo' },
}

// Nombre legible de la tabla afectada
const ENTIDADES: Record<string, string> = {
  usuarios: 'usuario',
  entradas_clinicas: 'entrada',
  prescripciones: 'receta',
  qr_tokens: 'código',
  dispensaciones: 'entrega',
}

export function Auditoria() {
  const [filtros, setFiltros] = useState<FiltrosAuditoria>({})
  const registros = useCarga(() => listarAuditoria(filtros), [filtros])
  const usuarios = useCarga(listarUsuarios, [])
  const nombres = new Map((usuarios.datos ?? []).map((u) => [u.id, u.nombre]))

  const filtro = (clave: keyof FiltrosAuditoria) => ({
    id: `filtro-${clave}`,
    value: filtros[clave] ?? '',
    onChange: (e: { target: { value: string } }) => setFiltros((f) => ({ ...f, [clave]: e.target.value || undefined })),
  })

  const porDia = agrupar(registros.datos ?? [])

  return (
    <>
      <Encabezado
        titulo="Auditoría"
        descripcion="El pulso del sistema: cada acción importante queda registrada con quién, qué y cuándo. Solo se guardan identificadores, nunca datos clínicos."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CampoSelector etiqueta="Acción" {...filtro('accion')}>
          <option value="">Todas</option>
          {Object.entries(ACCIONES).map(([clave, a]) => (
            <option key={clave} value={clave}>{a.texto[0].toUpperCase() + a.texto.slice(1)}</option>
          ))}
        </CampoSelector>
        <CampoSelector etiqueta="Persona" {...filtro('usuarioId')}>
          <option value="">Todas</option>
          {(usuarios.datos ?? []).map((u) => (
            <option key={u.id} value={u.id}>{u.nombre}</option>
          ))}
        </CampoSelector>
        <CampoTexto etiqueta="Desde" type="date" max={isoDia(new Date())} {...filtro('desde')} />
        <CampoTexto etiqueta="Hasta" type="date" max={isoDia(new Date())} {...filtro('hasta')} />
      </div>

      <div className="mt-10 max-w-3xl" aria-live="polite">
        {registros.error && <Alerta>{registros.error}</Alerta>}
        {registros.cargando && !registros.datos && <Esqueleto filas={5} />}
        {registros.datos?.length === 0 && (
          <Vacio titulo="Nada registrado con estos filtros">Prueba ampliando las fechas o quitando un filtro.</Vacio>
        )}
        {porDia.map(([dia, lista], d) => (
          <section key={dia} className="mb-10">
            <h2 className="sticky top-28 z-10 md:top-16 bg-bruma-clara py-2 text-sm font-bold text-pizarra-suave">
              {etiquetaDia(dia)}
            </h2>
            <ol className="relative mt-2 border-l-2 border-linea pl-6">
              {lista.map((registro, i) => {
                const accion = ACCIONES[registro.accion] ?? { texto: registro.accion.toLowerCase(), punto: 'bg-pizarra-suave' }
                const actor = registro.usuarioId ? (nombres.get(registro.usuarioId) ?? 'Alguien') : null
                const primero = d === 0 && i === 0
                return (
                  <motion.li
                    key={registro.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i, 10) * 0.03, duration: 0.3 }}
                    className="relative py-2.5"
                  >
                    <span className="absolute top-[18px] -left-[31px] grid size-2.5 place-items-center" aria-hidden="true">
                      {primero && <span className={`absolute inset-0 animate-[latido_1.8s_ease-out_infinite] rounded-full ${accion.punto}`} />}
                      <span className={`relative size-2.5 rounded-full ${accion.punto}`} />
                    </span>
                    <p className="grid grid-cols-[3rem_1fr] items-baseline gap-x-3">
                      <span className="text-sm text-pizarra-suave tabular-nums">{formatoHora(registro.createdAt)}</span>
                      <span>
                        {actor ? (
                          <>
                            <span className="font-semibold">{actor}</span> {accion.texto}
                          </>
                        ) : (
                          <span className="font-semibold">{accion.texto[0].toUpperCase() + accion.texto.slice(1)}</span>
                        )}
                        {registro.entidadId && registro.entidadId !== registro.usuarioId && (
                          <span className="text-pizarra-suave">
                            {' '}
                            · {ENTIDADES[registro.entidad] ?? registro.entidad}{' '}
                            <span className="tabular-nums">
                              {nombres.get(registro.entidadId) ?? registro.entidadId.slice(0, 8).toUpperCase()}
                            </span>
                          </span>
                        )}
                      </span>
                    </p>
                  </motion.li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>
    </>
  )
}

function agrupar(registros: RegistroAuditoria[]): [string, RegistroAuditoria[]][] {
  const grupos = new Map<string, RegistroAuditoria[]>()
  for (const r of [...registros].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const dia = isoDia(new Date(r.createdAt))
    grupos.set(dia, [...(grupos.get(dia) ?? []), r])
  }
  return [...grupos]
}

function etiquetaDia(dia: string): string {
  const hoy = isoDia(new Date())
  const ayer = isoDia(new Date(Date.now() - 86_400_000))
  if (dia === hoy) return 'Hoy'
  if (dia === ayer) return 'Ayer'
  return formatoLargo(dia + 'T00:00:00')
}
