import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

function claseControl(invalido: boolean, extra = '') {
  return `peer w-full rounded-xl border bg-white px-4 text-base text-pizarra placeholder:text-pizarra-suave/85 transition-colors duration-150 outline-none hover:border-teal/60 focus:border-cian disabled:bg-bruma-clara disabled:text-pizarra-suave ${
    invalido ? 'border-error/60' : 'border-linea'
  } ${extra}`
}

type Base = {
  id: string
  etiqueta: string
  error?: string
  ayuda?: string
  // Marca el campo como inválido sin mostrar mensaje propio (p. ej. cuando el error es del formulario)
  invalido?: boolean
}

// Etiqueta + control + mensaje. Al enfocar, un trazo cian con punto final recorre el borde inferior.
function Marco({ id, etiqueta, error, ayuda, invalido, children }: Base & { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={`text-sm font-semibold ${error || invalido ? 'text-error' : 'text-pizarra'}`}>
        {etiqueta}
      </label>
      <div className="relative">
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-0 left-4 h-0.5 origin-left scale-x-0 rounded-full bg-cian transition-transform duration-300 ease-[var(--ease-salida)] peer-focus:scale-x-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 -bottom-[3px] size-2 scale-0 rounded-full bg-cian transition-transform delay-200 duration-200 ease-[var(--ease-salida)] peer-focus:scale-100"
        />
      </div>
      {(error || ayuda) && (
        <p id={`${id}-nota`} className={`text-sm ${error ? 'text-error' : 'text-pizarra-suave'}`}>
          {error ?? ayuda}
        </p>
      )}
    </div>
  )
}

function aria(id: string, error?: string, ayuda?: string, invalido?: boolean) {
  return {
    'aria-invalid': !!error || !!invalido,
    'aria-describedby': error || ayuda ? `${id}-nota` : undefined,
  }
}

export function CampoTexto({
  id,
  etiqueta,
  error,
  ayuda,
  invalido,
  accesorio,
  className = '',
  ...props
}: Base & InputHTMLAttributes<HTMLInputElement> & { accesorio?: ReactNode }) {
  return (
    <Marco id={id} etiqueta={etiqueta} error={error} ayuda={ayuda} invalido={invalido}>
      <input
        id={id}
        {...aria(id, error, ayuda, invalido)}
        className={claseControl(!!error || !!invalido, `h-12 ${accesorio ? 'pr-12' : ''} ${className}`)}
        {...props}
      />
      {accesorio}
    </Marco>
  )
}

export function CampoArea({
  id,
  etiqueta,
  error,
  ayuda,
  invalido,
  className = '',
  ...props
}: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Marco id={id} etiqueta={etiqueta} error={error} ayuda={ayuda} invalido={invalido}>
      <textarea
        id={id}
        rows={3}
        {...aria(id, error, ayuda, invalido)}
        className={claseControl(!!error || !!invalido, `resize-y py-3 leading-relaxed ${className}`)}
        {...props}
      />
    </Marco>
  )
}

export function CampoSelector({
  id,
  etiqueta,
  error,
  ayuda,
  invalido,
  children,
  className = '',
  ...props
}: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Marco id={id} etiqueta={etiqueta} error={error} ayuda={ayuda} invalido={invalido}>
      <select
        id={id}
        {...aria(id, error, ayuda, invalido)}
        className={claseControl(!!error || !!invalido, `h-12 appearance-none bg-[url(/flecha.svg)] bg-[length:18px] bg-[right_14px_center] bg-no-repeat pr-10 ${className}`)}
        {...props}
      >
        {children}
      </select>
    </Marco>
  )
}
