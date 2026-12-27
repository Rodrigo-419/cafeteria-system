// Etiquetas de presentación del panel de control. Los mapas guardan claves
// estables: la traducción se resuelve al renderizar, nunca al cargar el módulo.
import type { ClavePanel } from '@/i18n/types'
import type { TonoStatusPill } from '@/components/shared/StatusPill'
import type { EstadoEquipo } from '@/types/api'

export const ETIQUETA_ESTADO_EQUIPO: Record<EstadoEquipo, ClavePanel> = {
  funcionando: 'estadoFuncionando',
  danado: 'estadoDanado',
  en_mantenimiento: 'estadoMantenimiento',
  retirado: 'estadoRetirado',
}

export const TONO_ESTADO_EQUIPO: Record<EstadoEquipo, TonoStatusPill> = {
  funcionando: 'success',
  danado: 'error',
  en_mantenimiento: 'warning',
  retirado: 'neutral',
}

/** Orden de presentación de los estados de equipo. */
export const ORDEN_ESTADOS_EQUIPO: readonly EstadoEquipo[] = [
  'funcionando',
  'en_mantenimiento',
  'danado',
  'retirado',
]
