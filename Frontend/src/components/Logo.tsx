// Símbolo de HealthTrace redibujado en SVG a partir de Docs/LogoHealthTrace.jpeg.
// pathLength="1" permite animar el trazo con stroke-dashoffset sin medir cada path.
export function Simbolo({
  animado = false,
  claro = false,
  heredado = false,
  className = '',
}: {
  animado?: boolean
  claro?: boolean
  // Un solo color, el que llegue por className (p. ej. el del rol)
  heredado?: boolean
  className?: string
}) {
  // En fondo teal los trazos pasan a blanco y cian claro para no perderse
  const primario = heredado ? '' : claro ? 'text-white' : 'text-teal'
  const secundario = heredado ? '' : claro ? 'text-cian-claro' : 'text-cian'
  return (
    <svg
      viewBox="0 0 720 720"
      fill="none"
      strokeWidth="42"
      className={`${animado ? 'trazo-animado' : ''} ${className}`}
      aria-hidden="true"
    >
      <g stroke="currentColor" className={primario}>
        <path pathLength={1} d="M493 152V107Q493 47 433 47H299Q239 47 239 107V440" />
        <path
          pathLength={1}
          d="M155 240H106Q48 240 48 298V432Q48 490 106 490H320V440Q320 405 355 405H377Q412 405 412 440V490H450"
        />
      </g>
      <g stroke="currentColor" className={secundario}>
        <path
          pathLength={1}
          d="M304 218V287Q304 322 339 322H375Q410 322 410 287V282Q410 240 452 240H618Q676 240 676 298V432Q676 490 618 490H577"
        />
        <path pathLength={1} d="M492 290V625Q492 683 434 683H297Q239 683 239 625V578" />
      </g>
      <circle cx="493" cy="152" r="37" fill="currentColor" className={primario} />
      <circle cx="155" cy="237" r="37" fill="currentColor" className={primario} />
      <circle cx="577" cy="492" r="37" fill="currentColor" className={secundario} />
      <circle cx="238" cy="578" r="37" fill="currentColor" className={secundario} />
    </svg>
  )
}

// Logo horizontal: símbolo + wordmark. "claro" es para fondos oscuros (texto blanco).
export function Logo({ claro = false, animado = false }: { claro?: boolean; animado?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Simbolo claro={claro} animado={animado} className="size-8" />
      <span className={`text-xl font-extrabold tracking-[-0.03em] ${claro ? 'text-white' : 'text-pizarra'}`}>
        Health<span className={claro ? 'text-teal-claro' : 'text-cian'}>Trace</span>
      </span>
    </span>
  )
}
