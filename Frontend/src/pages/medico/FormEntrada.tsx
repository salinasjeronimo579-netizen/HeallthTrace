import { AnimatePresence, motion } from 'motion/react'
import { useState, type FormEvent } from 'react'

import { mensajeDeError } from '../../api/cliente'
import { registrarEntrada, type Entrada } from '../../api/historia'
import { IconoCerrar } from '../../components/Iconos'
import { Alerta } from '../../components/ui/Alerta'
import { Boton } from '../../components/ui/Boton'
import { CampoArea, CampoTexto } from '../../components/ui/Campo'
import { formatoCorto } from '../../utils/fechas'

const VACIO = { motivo: '', diagnostico: '', tratamiento: '' }

export function FormEntrada({
  pacienteId,
  corrige,
  onCancelarCorreccion,
  onRegistrada,
}: {
  pacienteId: string
  corrige?: Entrada
  onCancelarCorreccion: () => void
  onRegistrada: (entrada: Entrada) => void
}) {
  // Al corregir se parte del texto original para cambiar solo lo necesario
  const [datos, setDatos] = useState(
    corrige ? { motivo: corrige.motivo, diagnostico: corrige.diagnostico, tratamiento: corrige.tratamiento } : VACIO,
  )
  const [faltan, setFaltan] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  // RN-01: la entrada no se edita ni se borra, así que se confirma antes de guardar
  const [confirmando, setConfirmando] = useState(false)

  const cambiar = (campo: keyof typeof VACIO) => (e: { target: { value: string } }) => {
    setDatos((d) => ({ ...d, [campo]: e.target.value }))
    setConfirmando(false)
  }
  const vacio = (campo: keyof typeof VACIO) => (faltan && !datos[campo].trim() ? 'Este campo es obligatorio.' : undefined)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!datos.motivo.trim() || !datos.diagnostico.trim() || !datos.tratamiento.trim()) {
      setFaltan(true)
      return
    }
    if (!confirmando) {
      setConfirmando(true)
      return
    }
    setGuardando(true)
    setError(null)
    try {
      const entrada = await registrarEntrada(pacienteId, {
        motivo: datos.motivo.trim(),
        diagnostico: datos.diagnostico.trim(),
        tratamiento: datos.tratamiento.trim(),
        entradaPreviaId: corrige?.id,
      })
      setDatos(VACIO)
      setFaltan(false)
      setConfirmando(false)
      onRegistrada(entrada)
    } catch (err) {
      setError(mensajeDeError(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <h2 className="text-xl font-bold tracking-[-0.02em]">{corrige ? 'Corregir entrada' : 'Nueva entrada'}</h2>
      {corrige ? (
        <div className="mt-3 flex items-start justify-between gap-3 rounded-xl bg-cian/10 px-4 py-3 text-sm text-pizarra">
          <p>
            Corriges la entrada del <strong>{formatoCorto(corrige.createdAt)}</strong>. La original no se borra: queda
            enlazada a esta.
          </p>
          <button
            type="button"
            onClick={onCancelarCorreccion}
            aria-label="Cancelar corrección"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-pizarra-suave hover:bg-white hover:text-teal"
          >
            <IconoCerrar className="size-4" />
          </button>
        </div>
      ) : (
        <p className="mt-1 text-sm text-pizarra-suave">Queda en la historia con la fecha y hora de hoy.</p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        <CampoTexto id="motivo" etiqueta="Motivo de consulta" value={datos.motivo} onChange={cambiar('motivo')} error={vacio('motivo')} />
        <CampoArea id="diagnostico" etiqueta="Diagnóstico" value={datos.diagnostico} onChange={cambiar('diagnostico')} error={vacio('diagnostico')} />
        <CampoArea id="tratamiento" etiqueta="Tratamiento" value={datos.tratamiento} onChange={cambiar('tratamiento')} error={vacio('tratamiento')} />
      </div>

      {error && (
        <div className="mt-4">
          <Alerta>{error}</Alerta>
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {confirmando ? (
          <motion.div
            key="confirmar"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 rounded-xl bg-bruma px-4 py-4"
            role="alert"
          >
            <p className="font-bold">Esta entrada no se podrá editar ni eliminar</p>
            <p className="mt-1 text-sm text-pizarra-suave">
              Si luego encuentras un error, tendrás que registrar una corrección enlazada a ella.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Boton type="submit" cargando={guardando} autoFocus className="flex-1">
                Sí, registrar
              </Boton>
              <Boton variante="fantasma" onClick={() => setConfirmando(false)} disabled={guardando}>
                Revisar de nuevo
              </Boton>
            </div>
          </motion.div>
        ) : (
          <motion.div key="registrar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6">
            <Boton type="submit" className="w-full">
              {corrige ? 'Registrar corrección' : 'Registrar entrada'}
            </Boton>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  )
}
