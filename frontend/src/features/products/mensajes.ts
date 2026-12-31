// Traducción de errores de la API de productos a mensajes en español.
//
// El backend responde con mensajes precisos (unicidad, borrado con
// dependencias, rango de precio). Se prioriza el mensaje del servidor cuando
// aporta detalle y, si no, se cae a un texto por código HTTP.
import type { TFunction } from 'i18next'
import { ApiError } from '@/lib/api/errors'

export type ContextoProductos =
  | 'catalogo'
  | 'carta'
  | 'crear'
  | 'editar'
  | 'eliminar'
  | 'precio'

function textoDelServidor(error: ApiError): string | null {
  const mensaje = error.mensajes.join(' ').trim()
  return mensaje.length > 0 ? mensaje : null
}

/** Mensaje listo para mostrar según el contexto y el código HTTP. */
export function mensajeDeError(
  error: unknown,
  contexto: ContextoProductos,
  t: TFunction<'productos'>,
  tComun: TFunction<'comun'>,
): string {
  if (!(error instanceof ApiError)) {
    return tComun('sinConexion')
  }

  const delServidor = textoDelServidor(error)

  switch (error.status) {
    case 400:
      return delServidor ?? t('errorDatosInvalidos')
    case 403:
      if (contexto === 'precio' || contexto === 'carta') {
        return delServidor ?? t('errorSinPermisoPrecios')
      }
      return delServidor ?? t('errorSinPermisoCatalogo')
    case 404:
      if (contexto === 'precio' || contexto === 'carta') {
        return delServidor ?? t('errorFueraAlcancePrecios')
      }
      return t('errorRecursoNoExiste')
    case 409:
      // Unicidad de nombres o borrado con dependencias: el servidor lo explica.
      return delServidor ?? t('errorConflictoEstado')
    default:
      return delServidor ?? t('errorEstado', { status: error.status })
  }
}
