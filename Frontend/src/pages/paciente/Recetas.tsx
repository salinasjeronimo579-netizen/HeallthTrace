import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { mensajeDeError } from '../../api/cliente'
import { generarQr, type Qr } from '../../api/dispensacion'
import { misPrescripciones, type Prescripcion } from '../../api/prescripciones'
import { IconoQr } from '../../components/Iconos'
import { QrVivo } from '../../components/QrVivo'
import { Receta } from '../../components/Receta'
import { Alerta } from '../../components/ui/Alerta'
import { Boton } from '../../components/ui/Boton'
import { Encabezado } from '../../components/ui/Encabezado'
import { Esqueleto } from '../../components/ui/Esqueleto'
import { Segmentado } from '../../components/ui/Segmentado'
import { Vacio } from '../../components/ui/Vacio'
import { useCarga } from '../../hooks/useCarga'

type Filtro = 'activa' | 'todas'

export function Recetas() {
  const { datos, error, cargando } = useCarga(misPrescripciones, [])
  const [filtro, setFiltro] = useState<Filtro>('activa')
  const visibles = (datos ?? []).filter((r) => filtro === 'todas' || r.estado === 'activa')

  return (
    <>
      <Encabezado
        titulo="Mis recetas"
        descripcion="Para retirar una receta activa, genera su código QR y muéstralo en la farmacia."
        acciones={
          <Segmentado<Filtro>
            etiqueta="Qué recetas mostrar"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'activa', etiqueta: 'Activas' },
              { valor: 'todas', etiqueta: 'Todas' },
            ]}
          />
        }
      />
      <div className="mt-10">
        {error && <Alerta>{error}</Alerta>}
        {cargando && !datos && <Esqueleto filas={3} />}
        {datos && visibles.length === 0 && (
          <Vacio titulo={filtro === 'activa' ? 'No tienes recetas activas' : 'Aún no tienes recetas'}>
            {filtro === 'activa' && datos.length > 0
              ? 'Las que ya retiraste o vencieron están en «Todas».'
              : 'Cuando tu médico te formule algo, la receta aparecerá aquí.'}
          </Vacio>
        )}
        <motion.div layout className="grid items-start gap-6 lg:grid-cols-2">
          <AnimatePresence initial={false} mode="popLayout">
            {visibles.map((receta) => (
              <motion.div
                key={receta.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <RecetaConQr receta={receta} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  )
}

function RecetaConQr({ receta }: { receta: Prescripcion }) {
  const [qr, setQr] = useState<{ datos: Qr; generadoEn: number } | null>(null)
  const [generando, setGenerando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Se genera al pulsar (no al montar): cada QR nuevo anula el anterior
  async function generar() {
    setGenerando(true)
    setError(null)
    try {
      setQr({ datos: await generarQr(receta.id), generadoEn: Date.now() })
    } catch (err) {
      setError(mensajeDeError(err))
    } finally {
      setGenerando(false)
    }
  }

  return (
    <Receta receta={receta}>
      {receta.estado === 'activa' && (
        <>
          <AnimatePresence initial={false} mode="wait">
            {qr ? (
              <motion.div
                key="qr"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <QrVivo qr={qr.datos} generadoEn={qr.generadoEn} onRenovar={generar} renovando={generando} />
                <button
                  type="button"
                  onClick={() => setQr(null)}
                  className="mt-2 text-sm font-semibold text-pizarra-suave underline decoration-linea underline-offset-4 hover:text-teal"
                >
                  Ocultar código
                </button>
              </motion.div>
            ) : (
              <motion.div key="boton" exit={{ opacity: 0 }}>
                <Boton className="w-full" cargando={generando} onClick={generar} icono={<IconoQr className="size-5" />}>
                  Mostrar QR para retirar
                </Boton>
              </motion.div>
            )}
          </AnimatePresence>
          {error && (
            <div className="mt-3">
              <Alerta>{error}</Alerta>
            </div>
          )}
        </>
      )}
    </Receta>
  )
}
