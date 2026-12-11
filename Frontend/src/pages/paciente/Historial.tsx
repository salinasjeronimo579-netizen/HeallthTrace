import { misEntradas } from '../../api/historia'
import { LineaDeTiempo } from '../../components/LineaDeTiempo'
import { Alerta } from '../../components/ui/Alerta'
import { Encabezado } from '../../components/ui/Encabezado'
import { Esqueleto } from '../../components/ui/Esqueleto'
import { Vacio } from '../../components/ui/Vacio'
import { useCarga } from '../../hooks/useCarga'

export function Historial() {
  const { datos, error, cargando } = useCarga(misEntradas, [])

  return (
    <>
      <Encabezado
        titulo="Mi historial"
        descripcion="Cada consulta queda registrada tal como la escribió tu médico. Si algo se corrige, verás la corrección enlazada a la original."
      />
      <div className="mt-10 max-w-3xl">
        {error && <Alerta>{error}</Alerta>}
        {cargando && !datos && <Esqueleto filas={4} />}
        {datos?.length === 0 && (
          <Vacio titulo="Aún no tienes consultas registradas">
            Cuando un médico registre tu primera consulta, aparecerá aquí.
          </Vacio>
        )}
        {!!datos?.length && <LineaDeTiempo entradas={datos} />}
      </div>
    </>
  )
}
