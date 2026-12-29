// Traducción de errores de la API de inventario a mensajes en español.
//
// El backend responde con mensajes precisos (unicidad, borrado con stock,
// insumo no dado de alta o descontinuado, fuera de alcance). Se prioriza el
// mensaje del servidor cuando aporta detalle y, si no, se cae a un texto por
// código HTTP. Los textos generados en el frontend pasan por `t()`; los del
// servidor se muestran tal cual.
import type { TFunction } from 'i18next'
import { ApiError } from '@/lib/api/errors'

export type ContextoInventario =
  | 'insumos'
  | 'crear'
  | 'editar'
  | 'eliminar'
  | 'stock'
  | 'configurar'
  | 'entrada'
  | 'alertas'
  | 'recuento'
  | 'movimiento'

function textoDelServidor(error: ApiError): string | null {
  const mensaje = error.mensajes.join(' ').trim()
  return mensaje.length > 0 ? mensaje : null
}

/** Mensaje listo para mostrar según el contexto y el código HTTP. */
export function mensajeDeError(
  error: unknown,
  contexto: ContextoInventario,
  t: TFunction<'inventario'>,
  tComun: TFunction<'comun'>,
): string {
  if (!(error instanceof ApiError)) {
    return tComun('sinConexion')
  }

  const delServidor = textoDelServidor(error)

  switch (error.status) {
    case 400:
      return delServidor ?? t('errorSolicitudInvalida')
    case 403:
      if (contexto === 'crear' || contexto === 'editar' || contexto === 'eliminar') {
        return delServidor ?? t('errorNoPermisoCatalogo')
      }
      if (contexto === 'recuento') {
        return delServidor ?? t('errorNoPermisoRecuentos')
      }
      if (contexto === 'movimiento') {
        return delServidor ?? t('errorNoPermisoMovimientos')
      }
      return delServidor ?? t('errorNoPermisoInventario')
    case 404:
      if (
        contexto === 'stock' ||
        contexto === 'configurar' ||
        contexto === 'entrada'
      ) {
        return delServidor ?? t('errorFueraAlcanceStock')
      }
      if (contexto === 'recuento') {
        return delServidor ?? t('errorRecuentoFueraAlcance')
      }
      return t('errorRecursoFueraAlcance')
    case 409:
      // Unicidad de nombres, borrado con stock o insumo descontinuado: el
      // servidor lo explica.
      return delServidor ?? t('errorConflictoEstado')
    default:
      return delServidor ?? t('errorEstado', { status: error.status })
  }
}
