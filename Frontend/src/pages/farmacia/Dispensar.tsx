import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useState, type FormEvent } from 'react'

import { mensajeDeError } from '../../api/cliente'
import { dispensar, validarQr, type Dispensacion, type ValidacionQr } from '../../api/dispensacion'
import { BotonMantener } from '../../components/BotonMantener'
import { Escaner, hayEscanerNativo } from '../../components/Escaner'
import { Talon } from '../../components/Talon'
import { Alerta } from '../../components/ui/Alerta'
import { Boton } from '../../components/ui/Boton'
import { CampoTexto } from '../../components/ui/Campo'
import { Encabezado } from '../../components/ui/Encabezado'
import { formatoHora } from '../../utils/fechas'

type Paso =
  | { tipo: 'leer' }
  | { tipo: 'revisar'; token: string; receta: ValidacionQr }
  | { tipo: 'entregada'; receta: ValidacionQr; dispensacion: Dispensacion }

const transicion = { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const }

export function Dispensar() {
  const [paso, setPaso] = useState<Paso>({ tipo: 'leer' })
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  const validar = useCallback(async (token: string) => {
    setCargando(true)
    setError(null)
    try {
      setPaso({ tipo: 'revisar', token, receta: await validarQr(token) })
    } catch (err) {
      setError(mensajeDeError(err))
    } finally {
      setCargando(false)
    }
  }, [])

  async function entregar(token: string, receta: ValidacionQr) {
    setCargando(true)
    setError(null)
    try {
      setPaso({ tipo: 'entregada', receta, dispensacion: await dispensar(token) })
    } catch (err) {
      setError(mensajeDeError(err))
    } finally {
      setCargando(false)
    }
  }

  function reiniciar() {
    setPaso({ tipo: 'leer' })
    setCodigo('')
    setError(null)
  }

  return (
    <>
      <Encabezado
        titulo="Dispensar"
        descripcion="Lee el QR que muestra el paciente. Solo verás lo necesario para entregar: medicamento, dosis y cantidad."
      />

      <div className="mt-10 max-w-xl">
        <AnimatePresence mode="wait" initial={false}>
          {paso.tipo === 'leer' && (
            <motion.div key="leer" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={transicion}>
              <Escaner onLeido={validar} />
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault()
                  // El paciente ve el código en bloques: se quitan los espacios antes de validar
                  const token = codigo.replace(/\s/g, '')
                  if (token) {
                    validar(token)
                  }
                }}
                noValidate
                className={`flex flex-col gap-4 ${hayEscanerNativo ? 'mt-8 border-t border-linea pt-8' : ''}`}
              >
                <CampoTexto
                  id="codigo"
                  etiqueta={hayEscanerNativo ? 'O pega el código' : 'Código del QR'}
                  ayuda={hayEscanerNativo ? undefined : 'Este navegador no puede leer QR con la cámara. Escribe el código que el paciente ve arriba de su QR, o usa un lector.'}
                  autoComplete="off"
                  spellCheck={false}
                  value={codigo}
                  onChange={(e) => {
                    setCodigo(e.target.value)
                    setError(null)
                  }}
                />
                <Boton type="submit" cargando={cargando} disabled={!codigo.replace(/\s/g, '')}>
                  Validar código
                </Boton>
              </form>
            </motion.div>
          )}

          {paso.tipo === 'revisar' && (
            <motion.div key="revisar" initial={{ opacity: 0, y: 24, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
              <Ticket receta={paso.receta} titulo="Receta lista para entregar" />
              <div className="mt-6">
                <BotonMantener cargando={cargando} onCompletar={() => entregar(paso.token, paso.receta)}>
                  Mantén presionado para entregar
                </BotonMantener>
                <p className="mt-2 text-center text-sm text-pizarra-suave">
                  Una receta se entrega una sola vez. Suelta antes de que se llene para cancelar.
                </p>
              </div>
              <Boton variante="fantasma" className="mt-4 w-full" onClick={reiniciar}>
                Leer otro código
              </Boton>
            </motion.div>
          )}

          {paso.tipo === 'entregada' && (
            <motion.div key="entregada" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={transicion}>
              <div className="flex items-center gap-4">
                <Confirmacion />
                <div>
                  <h2 className="text-2xl font-extrabold tracking-[-0.02em]">Entregado</h2>
                  <p className="text-pizarra-suave tabular-nums">
                    Registrado a las {formatoHora(paso.dispensacion.createdAt)}. La receta ya no se puede volver a usar.
                  </p>
                </div>
              </div>
              <div className="mt-8">
                <Ticket receta={paso.receta} titulo="Medicamentos entregados" apagado />
              </div>
              <Boton className="mt-6 w-full" onClick={reiniciar}>
                Atender a otro paciente
              </Boton>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="mt-5">
            <Alerta>{error}</Alerta>
          </div>
        )}
      </div>
    </>
  )
}

function Ticket({ receta, titulo, apagado }: { receta: ValidacionQr; titulo: string; apagado?: boolean }) {
  return (
    <Talon
      apagado={apagado}
      cabecera={
        <div>
          <h2 className="text-lg font-bold">{titulo}</h2>
          <p className="text-sm text-pizarra-suave tabular-nums">Receta {receta.prescripcionId.slice(0, 8).toUpperCase()}</p>
        </div>
      }
    >
      <ul className="flex flex-col gap-3">
        {receta.items.map((item, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.08, duration: 0.35 }}
            className="flex items-baseline justify-between gap-4"
          >
            <div>
              <p className="font-bold">{item.medicamento}</p>
              <p className="text-sm text-pizarra-suave">{item.dosis}</p>
            </div>
            <p className="shrink-0 text-2xl font-extrabold tabular-nums">
              <span className="text-base font-semibold text-pizarra-suave">×</span>
              {item.cantidad}
            </p>
          </motion.li>
        ))}
      </ul>
    </Talon>
  )
}

// Círculo y check que se dibujan al confirmar la entrega
function Confirmacion() {
  return (
    <svg viewBox="0 0 56 56" className="size-14 shrink-0" aria-hidden="true">
      <motion.circle cx="28" cy="28" r="25" fill="none" strokeWidth="3" className="stroke-teal"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
      <motion.path d="M17 29l7.5 7.5L40 21" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-cian"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.45, duration: 0.4, ease: [0.16, 1, 0.3, 1] }} />
    </svg>
  )
}
