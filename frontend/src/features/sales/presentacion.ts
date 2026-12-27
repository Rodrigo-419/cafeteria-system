// Etiquetas y utilidades de presentación del módulo de ventas. Los mapas
// guardan claves estables: la traducción se resuelve al renderizar, nunca al
// cargar el módulo.
import type { ClaveVentas } from '@/i18n/types'
import { aCentimos } from '@/lib/format/money'
import type { EstadoVenta, MetodoPagoVenta } from '@/types/api'

export const ETIQUETA_ESTADO: Record<EstadoVenta, ClaveVentas> = {
  completada: 'estadoCompletada',
  anulada: 'estadoAnulada',
}

export const ETIQUETA_METODO: Record<MetodoPagoVenta, ClaveVentas> = {
  efectivo: 'metodoEfectivo',
  tarjeta: 'metodoTarjeta',
}

/** Precio decimal del backend ("12.50") a céntimos enteros, o `null` si es inválido. */
export function precioEnCentimos(precio: string): number | null {
  try {
    return aCentimos(precio)
  } catch {
    return null
  }
}
