import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { IconoCamara } from './Iconos'
import { Boton } from './ui/Boton'

// BarcodeDetector es nativo en Chrome/Edge/Android; aún no está en los tipos de TypeScript
interface Detector {
  detect: (fuente: HTMLVideoElement) => Promise<{ rawValue: string }[]>
}
declare global {
  interface Window {
    BarcodeDetector?: new (opciones: { formats: string[] }) => Detector
  }
}

// eslint-disable-next-line react-refresh/only-export-components -- constante ligada a este componente
export const hayEscanerNativo = typeof window !== 'undefined' && 'BarcodeDetector' in window

// Lee un QR con la cámara trasera. En navegadores sin BarcodeDetector no se muestra (queda pegar el código).
export function Escaner({ onLeido }: { onLeido: (texto: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [activo, setActivo] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!activo || !window.BarcodeDetector) {
      return
    }
    const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
    let flujo: MediaStream | null = null
    let intervalo: ReturnType<typeof setInterval> | undefined
    let vigente = true

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then((stream) => {
        if (!vigente || !video.current) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        flujo = stream
        video.current.srcObject = stream
        intervalo = setInterval(async () => {
          if (!video.current || video.current.readyState < 2) {
            return
          }
          const [codigo] = await detector.detect(video.current).catch(() => [])
          if (codigo && vigente) {
            vigente = false
            setActivo(false)
            onLeido(codigo.rawValue)
          }
        }, 300)
      })
      .catch(() => {
        setError('No pudimos usar la cámara. Revisa el permiso del navegador o pega el código.')
        setActivo(false)
      })

    return () => {
      vigente = false
      clearInterval(intervalo)
      flujo?.getTracks().forEach((t) => t.stop())
    }
  }, [activo, onLeido])

  if (!hayEscanerNativo) {
    return null
  }

  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence initial={false}>
        {activo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl bg-pizarra">
              <video ref={video} autoPlay playsInline muted className="size-full object-cover" />
              <Visor />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {error && <p className="text-sm text-error">{error}</p>}
      <Boton
        variante="secundario"
        icono={<IconoCamara className="size-5" />}
        onClick={() => {
          setError(null)
          setActivo((a) => !a)
        }}
      >
        {activo ? 'Cerrar cámara' : 'Escanear con la cámara'}
      </Boton>
    </div>
  )
}

// Esquinas trazadas y una línea cian que barre el visor
function Visor() {
  const esquina = 'absolute size-10 border-cian-claro'
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-8">
      <span className={`${esquina} top-0 left-0 rounded-tl-xl border-t-[3px] border-l-[3px]`} />
      <span className={`${esquina} top-0 right-0 rounded-tr-xl border-t-[3px] border-r-[3px]`} />
      <span className={`${esquina} bottom-0 left-0 rounded-bl-xl border-b-[3px] border-l-[3px]`} />
      <span className={`${esquina} right-0 bottom-0 rounded-br-xl border-r-[3px] border-b-[3px]`} />
      <motion.span
        animate={{ top: ['8%', '92%', '8%'] }}
        transition={{ duration: 2.4, ease: 'easeInOut', repeat: Infinity }}
        className="absolute inset-x-2 h-0.5 rounded-full bg-cian-claro"
      />
    </div>
  )
}
