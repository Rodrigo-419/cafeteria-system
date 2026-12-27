import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import type { EstadoVenta } from '@/types/api'
import { ETIQUETA_ESTADO } from './presentacion'

/** Distingue visualmente una venta anulada de una completada. */
export function SaleStatusBadge({ estado }: { estado: EstadoVenta }) {
  const { t } = useTranslation('ventas')
  return estado === 'anulada' ? (
    <Badge variant="destructive">{t(ETIQUETA_ESTADO.anulada)}</Badge>
  ) : (
    <Badge variant="success">{t(ETIQUETA_ESTADO.completada)}</Badge>
  )
}
