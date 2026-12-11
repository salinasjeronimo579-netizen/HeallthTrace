// Íconos de trazo, con terminales redondeadas como el símbolo.
import type { ReactNode } from 'react'

type Props = { className?: string }

function Icono({ className = 'size-5', children }: Props & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function IconoOjo(props: Props) {
  return (
    <Icono {...props}>
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </Icono>
  )
}

export function IconoOjoCerrado(props: Props) {
  return (
    <Icono {...props}>
      <path d="M4 4l16 16" />
      <path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.7 3.4M6.6 6.6C4 8.3 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.6 0 3-.4 4.3-1" />
      <path d="M9.9 9.9a2.8 2.8 0 0 0 4.2 4.2" />
    </Icono>
  )
}

export function IconoSalir(props: Props) {
  return (
    <Icono {...props}>
      <path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14" />
      <path d="M10 8l-4 4 4 4M6 12h9" />
    </Icono>
  )
}

export function IconoAlerta(props: Props) {
  return (
    <Icono {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5" />
      <circle cx="12" cy="16.5" r="0.6" fill="currentColor" />
    </Icono>
  )
}

export function IconoBuscar(props: Props) {
  return (
    <Icono {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 20 20" />
    </Icono>
  )
}

export function IconoFlecha(props: Props) {
  return (
    <Icono {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Icono>
  )
}

export function IconoMas(props: Props) {
  return (
    <Icono {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icono>
  )
}

export function IconoCerrar(props: Props) {
  return (
    <Icono {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icono>
  )
}

export function IconoCheck(props: Props) {
  return (
    <Icono {...props}>
      <path d="M4.5 12.5 9.5 17.5 19.5 7" />
    </Icono>
  )
}

export function IconoReloj(props: Props) {
  return (
    <Icono {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Icono>
  )
}

export function IconoQr(props: Props) {
  return (
    <Icono {...props}>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <path d="M14 14h2v2M20 14v6h-6M17 17v3" />
    </Icono>
  )
}

export function IconoCamara(props: Props) {
  return (
    <Icono {...props}>
      <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5Z" />
      <circle cx="12" cy="12.5" r="3.5" />
    </Icono>
  )
}

export function IconoLapiz(props: Props) {
  return (
    <Icono {...props}>
      <path d="M4.5 19.5l1-4L15.8 5.2a2 2 0 0 1 2.9 0l.1.1a2 2 0 0 1 0 2.9L8.5 18.5Z" />
      <path d="M13.5 7.5l3 3" />
    </Icono>
  )
}

export function IconoReceta(props: Props) {
  return (
    <Icono {...props}>
      <path d="M7 3.5h7.5L19 8v11a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1-1.5Z" />
      <path d="M14 3.5V8h5M9 12.5h6M9 16h4" />
    </Icono>
  )
}

export function IconoHistorial(props: Props) {
  return (
    <Icono {...props}>
      <path d="M7 4v16" />
      <circle cx="7" cy="7" r="1.5" />
      <circle cx="7" cy="17" r="1.5" />
      <path d="M11 7h8M11 12h6M11 17h8" />
    </Icono>
  )
}

export function IconoUsuarios(props: Props) {
  return (
    <Icono {...props}>
      <circle cx="9" cy="8.5" r="3.5" />
      <path d="M3 19.5c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5" />
      <path d="M15.5 5.5a3.5 3.5 0 0 1 0 6.5M17.5 15.2c1.7.6 2.9 2 3.5 4.3" />
    </Icono>
  )
}

export function IconoPulso(props: Props) {
  return (
    <Icono {...props}>
      <path d="M3 12h4l2.5-6 4 12L16 12h5" />
    </Icono>
  )
}

export function IconoInicio(props: Props) {
  return (
    <Icono {...props}>
      <path d="M4 11 12 4.5 20 11" />
      <path d="M6.5 9.5V19h11V9.5" />
    </Icono>
  )
}

export function IconoQuitar(props: Props) {
  return (
    <Icono {...props}>
      <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />
    </Icono>
  )
}
