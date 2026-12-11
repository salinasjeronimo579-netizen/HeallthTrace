// Líneas que respiran mientras llega la información (en lugar de un spinner)
export function Esqueleto({ filas = 3 }: { filas?: number }) {
  return (
    <div aria-busy="true" aria-label="Cargando" className="flex flex-col gap-5 py-4">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="flex flex-col gap-2.5">
          <span className="h-4 w-2/5 animate-pulse rounded-full bg-linea/70" />
          <span className="h-3 w-4/5 animate-pulse rounded-full bg-linea/50" />
        </div>
      ))}
    </div>
  )
}
