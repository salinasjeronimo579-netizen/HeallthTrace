import { useEffect, useState } from 'react'
import QRCode from 'react-qr-code'

import type { Qr } from '../api/dispensacion'
import { cuentaRegresiva } from '../utils/fechas'
import { Boton } from './ui/Boton'

// QR de un solo uso con su vigencia (RN-04: 15 minutos) dibujada como un trazo que se va cerrando
export function QrVivo({ qr, generadoEn, onRenovar, renovando }: {
  qr: Qr
  generadoEn: number
  onRenovar: () => void
  renovando: boolean
}) {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(intervalo)
  }, [])

  const expira = new Date(qr.expiraEn).getTime()
  const restante = expira - ahora
  const vida = Math.min(1, Math.max(0, restante / (expira - generadoEn)))
  const vencido = restante <= 0
  const urgente = !vencido && restante < 60_000
  const apagado = vencido ? 'opacity-30 blur-[3px]' : ''

  return (
    <div className="py-2">
      {/* Mismo valor del QR en texto, por si la cámara de la farmacia falla */}
      <div className={`mb-4 transition-[filter,opacity] duration-500 ${apagado}`}>
        <p className="text-sm text-pizarra-suave">Código por si la cámara no lee el QR</p>
        <p
          aria-label={`Código: ${qr.token.split('').join(' ')}`}
          className="mt-1 flex flex-wrap gap-x-2.5 gap-y-1 rounded-xl bg-bruma-clara px-4 py-3 font-mono text-[15px] font-semibold tracking-wide text-pizarra select-all"
        >
          {grupos(qr.token).map((grupo, i) => (
            <span key={i}>{grupo}</span>
          ))}
        </p>
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-7">
        <div className="relative shrink-0 p-4">
          <svg aria-hidden="true" className="absolute inset-[1.5px] size-[calc(100%-3px)] overflow-visible">
            <rect width="100%" height="100%" rx="18" fill="none" strokeWidth="3" className="stroke-linea" />
            <rect
              width="100%"
              height="100%"
              rx="18"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - vida}
              className={`transition-[stroke-dashoffset] duration-1000 ease-linear ${urgente ? 'stroke-error' : 'stroke-cian'}`}
            />
          </svg>
          <div className={`rounded-xl bg-white p-3 transition-[filter,opacity] duration-500 ${apagado}`}>
            <QRCode value={qr.token} size={168} fgColor="#0f172a" bgColor="#ffffff" title="Código QR de la receta" />
          </div>
        </div>

        <div className="text-center sm:text-left">
          {vencido ? (
            <>
              <p className="text-lg font-bold">Este código venció</p>
              <p className="mt-1 max-w-[34ch] text-sm text-pizarra-suave">Genera uno nuevo para retirar tus medicamentos.</p>
              <Boton className="mt-4" tamano="chico" cargando={renovando} onClick={onRenovar}>
                Generar otro código
              </Boton>
            </>
          ) : (
            <>
              <p className="text-sm text-pizarra-suave">Vence en</p>
              <p
                aria-live="off"
                className={`text-4xl font-extrabold tracking-[-0.03em] tabular-nums ${urgente ? 'text-error' : ''}`}
              >
                {cuentaRegresiva(restante)}
              </p>
              <p className="mt-2 max-w-[34ch] text-sm text-pizarra-suave">
                Muéstralo en la farmacia. Sirve una sola vez; si generas otro, este deja de valer.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Bloques de 4 caracteres para dictarlo o escribirlo sin perderse
function grupos(token: string): string[] {
  return token.match(/.{1,4}/g) ?? []
}
