import { useTranslation } from 'react-i18next'
import { StatusPill } from '@/components/shared/StatusPill'
import { ETIQUETA_ESTADO_STOCK } from './presentacion'
import type { EstadoStockInsumo } from '@/types/api'

/** Estado de un insumo en la sucursal: activo (verde) o descontinuado (neutro). */
export function EstadoStockBadge({ estado }: { estado: EstadoStockInsumo }) {
  const { t } = useTranslation('inventario')
  return (
    <StatusPill tono={estado === 'activo' ? 'success' : 'neutral'}>
      {t(ETIQUETA_ESTADO_STOCK[estado])}
    </StatusPill>
  )
}
