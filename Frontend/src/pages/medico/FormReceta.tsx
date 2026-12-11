import { AnimatePresence, motion } from 'motion/react'
import { useState, type FormEvent } from 'react'

import { mensajeDeError } from '../../api/cliente'
import type { Entrada } from '../../api/historia'
import { buscarMedicamentos, crearPrescripcion, type Medicamento, type Prescripcion } from '../../api/prescripciones'
import { IconoCerrar, IconoMas, IconoQuitar } from '../../components/Iconos'
import { Alerta } from '../../components/ui/Alerta'
import { Boton } from '../../components/ui/Boton'
import { CampoTexto } from '../../components/ui/Campo'
import { Receta } from '../../components/Receta'
import { useCarga, useDiferido } from '../../hooks/useCarga'
import { formatoCorto, formatoLargo } from '../../utils/fechas'

interface Item {
  clave: number
  medicamento: Medicamento
  dosis: string
  frecuencia: string
  duracion: string
  cantidad: string
}

const ITEM_VACIO = { dosis: '', frecuencia: '', duracion: '', cantidad: '' }

// La receta se arma como un talonario: cada medicamento agregado se apila como una hoja
export function FormReceta({ pacienteId, entrada, onCerrar }: { pacienteId: string; entrada: Entrada; onCerrar: () => void }) {
  const [items, setItems] = useState<Item[]>([])
  const [medicamento, setMedicamento] = useState<Medicamento | null>(null)
  const [detalle, setDetalle] = useState(ITEM_VACIO)
  const [faltan, setFaltan] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [emitiendo, setEmitiendo] = useState(false)
  const [emitida, setEmitida] = useState<Prescripcion | null>(null)

  const cantidadValida = Number.isInteger(Number(detalle.cantidad)) && Number(detalle.cantidad) > 0
  const nota = (campo: keyof typeof ITEM_VACIO) =>
    faltan && (!detalle[campo].trim() || (campo === 'cantidad' && !cantidadValida))
      ? campo === 'cantidad'
        ? 'Escribe un número mayor que 0.'
        : 'Obligatorio.'
      : undefined

  function agregar(e: FormEvent) {
    e.preventDefault()
    if (!medicamento || !detalle.dosis.trim() || !detalle.frecuencia.trim() || !detalle.duracion.trim() || !cantidadValida) {
      setFaltan(true)
      return
    }
    setItems((actuales) => [{ clave: Date.now(), medicamento, ...detalle }, ...actuales])
    setMedicamento(null)
    setDetalle(ITEM_VACIO)
    setFaltan(false)
  }

  async function emitir() {
    setEmitiendo(true)
    setError(null)
    try {
      const receta = await crearPrescripcion({
        pacienteId,
        entradaClinicaId: entrada.id,
        items: items.map((i) => ({
          medicamentoId: i.medicamento.id,
          dosis: i.dosis.trim(),
          frecuencia: i.frecuencia.trim(),
          duracion: i.duracion.trim(),
          cantidad: Number(i.cantidad),
        })),
      })
      setEmitida(receta)
    } catch (err) {
      setError(mensajeDeError(err))
    } finally {
      setEmitiendo(false)
    }
  }

  if (emitida) {
    return (
      <div>
        <h2 className="text-xl font-bold tracking-[-0.02em]">Receta emitida</h2>
        <div className="mt-4">
          <Alerta tono="exito">
            El paciente ya la ve en «Mis recetas». Vence el {formatoLargo(emitida.venceEn)}.
          </Alerta>
        </div>
        <div className="mt-5">
          <Receta receta={emitida} />
        </div>
        <Boton className="mt-6 w-full" variante="secundario" onClick={onCerrar}>
          Volver a la historia
        </Boton>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-[-0.02em]">Emitir receta</h2>
          <p className="mt-1 text-sm text-pizarra-suave">
            Para la consulta del {formatoCorto(entrada.createdAt)}: {entrada.motivo}
          </p>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar receta"
          className="grid size-9 shrink-0 place-items-center rounded-lg text-pizarra-suave hover:bg-bruma hover:text-teal"
        >
          <IconoCerrar className="size-5" />
        </button>
      </div>

      <form onSubmit={agregar} noValidate className="mt-6 flex flex-col gap-4">
        <BuscadorMedicamento
          elegido={medicamento}
          onElegir={setMedicamento}
          error={faltan && !medicamento ? 'Elige un medicamento de la lista.' : undefined}
        />
        <div className="grid grid-cols-2 gap-3">
          <CampoTexto id="dosis" etiqueta="Dosis" placeholder="1 tableta" value={detalle.dosis} error={nota('dosis')}
            onChange={(e) => setDetalle((d) => ({ ...d, dosis: e.target.value }))} />
          <CampoTexto id="frecuencia" etiqueta="Frecuencia" placeholder="cada 8 horas" value={detalle.frecuencia} error={nota('frecuencia')}
            onChange={(e) => setDetalle((d) => ({ ...d, frecuencia: e.target.value }))} />
          <CampoTexto id="duracion" etiqueta="Duración" placeholder="5 días" value={detalle.duracion} error={nota('duracion')}
            onChange={(e) => setDetalle((d) => ({ ...d, duracion: e.target.value }))} />
          <CampoTexto id="cantidad" etiqueta="Cantidad" inputMode="numeric" placeholder="15" value={detalle.cantidad} error={nota('cantidad')}
            onChange={(e) => setDetalle((d) => ({ ...d, cantidad: e.target.value.replace(/\D/g, '') }))} />
        </div>
        <Boton type="submit" variante="secundario" icono={<IconoMas className="size-5" />}>
          Agregar a la receta
        </Boton>
      </form>

      <ul className="mt-6 flex flex-col gap-2" aria-label="Medicamentos de la receta">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.clave}
              layout
              initial={{ opacity: 0, y: -14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="flex items-start gap-3 rounded-xl border border-dashed border-linea bg-bruma-clara px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="font-bold">
                  {item.medicamento.nombre}{' '}
                  <span className="font-medium text-pizarra-suave">{item.medicamento.concentracion}</span>
                </p>
                <p className="text-sm text-pizarra-suave">
                  {item.dosis}, {item.frecuencia}, durante {item.duracion} · <span className="tabular-nums">×{item.cantidad}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setItems((actuales) => actuales.filter((i) => i.clave !== item.clave))}
                aria-label={`Quitar ${item.medicamento.nombre}`}
                className="grid size-8 shrink-0 place-items-center rounded-lg text-pizarra-suave hover:bg-white hover:text-error"
              >
                <IconoQuitar className="size-4" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {error && (
        <div className="mt-4">
          <Alerta>{error}</Alerta>
        </div>
      )}

      <Boton className="mt-6 w-full" disabled={!items.length} cargando={emitiendo} onClick={emitir}>
        {items.length
          ? `Emitir receta con ${items.length} ${items.length === 1 ? 'medicamento' : 'medicamentos'}`
          : 'Agrega al menos un medicamento'}
      </Boton>
    </div>
  )
}

function BuscadorMedicamento({
  elegido,
  onElegir,
  error,
}: {
  elegido: Medicamento | null
  onElegir: (m: Medicamento | null) => void
  error?: string
}) {
  const [texto, setTexto] = useState('')
  const q = useDiferido(texto.trim())
  const { datos } = useCarga(() => (q ? buscarMedicamentos(q) : Promise.resolve([])), [q])

  if (elegido) {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Medicamento</span>
        <div className="flex h-12 items-center justify-between gap-3 rounded-xl bg-teal px-4 text-white">
          <span className="truncate font-bold">
            {elegido.nombre} <span className="font-medium text-white/85">{elegido.concentracion} · {elegido.presentacion}</span>
          </span>
          <button
            type="button"
            onClick={() => onElegir(null)}
            aria-label="Cambiar medicamento"
            className="grid size-8 shrink-0 place-items-center rounded-lg hover:bg-white/15"
          >
            <IconoCerrar className="size-4" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <CampoTexto
        id="medicamento"
        etiqueta="Medicamento"
        placeholder="Busca por nombre, p. ej. acetaminofén"
        autoComplete="off"
        value={texto}
        error={error}
        onChange={(e) => setTexto(e.target.value)}
      />
      <AnimatePresence>
        {q && datos && (
          <motion.ul
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-[calc(100%+6px)] z-10 max-h-64 overflow-y-auto rounded-xl border border-linea bg-white p-1.5 shadow-[0_16px_32px_-12px_rgb(15_23_42/0.25)]"
          >
            {datos.length === 0 && <li className="px-3 py-2.5 text-sm text-pizarra-suave">Sin resultados para «{q}».</li>}
            {datos.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => {
                    onElegir(m)
                    setTexto('')
                  }}
                  className="w-full rounded-lg px-3 py-2.5 text-left hover:bg-bruma focus-visible:bg-bruma"
                >
                  <span className="font-semibold">{m.nombre}</span>{' '}
                  <span className="text-sm text-pizarra-suave">{m.concentracion} · {m.presentacion}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
