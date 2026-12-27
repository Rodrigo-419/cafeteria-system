// Traducción de errores de la API de ventas a mensajes en español.
//
// El backend responde con mensajes precisos (sin acentos y con el léxico del
// dominio). Aquí se prioriza el mensaje del servidor cuando aporta detalle y, si
// no, se cae a un texto por código HTTP pensado para el mostrador. Los textos
// generados en el frontend se traducen al renderizar; los del servidor no.
import type { TFunction } from 'i18next'
import { ApiError } from '@/lib/api/errors'

export type ContextoVentas = 'carta' | 'registrar' | 'listar' | 'anular'

function textoDelServidor(error: ApiError): string | null {
  const mensaje = error.mensajes.join(' ').trim()
  return mensaje.length > 0 ? mensaje : null
}

/** Mensaje listo para mostrar según el contexto y el código HTTP. */
export function mensajeDeError(
  error: unknown,
  contexto: ContextoVentas,
  t: TFunction<'ventas'>,
  tComun: TFunction<'comun'>,
): string {
  if (!(error instanceof ApiError)) {
    return tComun('sinConexion')
  }

  const delServidor = textoDelServidor(error)

  switch (error.status) {
    case 400:
      if (contexto === 'anular') {
        return delServidor ?? t('errorMotivoInvalido')
      }
      if (contexto === 'registrar') {
        return delServidor ?? t('errorVentaReglas')
      }
      return delServidor ?? t('errorSolicitudInvalida')
    case 403:
      if (contexto === 'registrar') {
        return delServidor ?? t('errorSinSucursalRegistrar')
      }
      if (contexto === 'anular') {
        return delServidor ?? t('errorNoPuedesAnular')
      }
      if (contexto === 'carta') {
        return delServidor ?? t('errorNoPermisoCarta')
      }
      return delServidor ?? t('errorNoPermisoVentas')
    case 404:
      if (contexto === 'registrar') {
        return t('errorOfertaNoCarta')
      }
      if (contexto === 'carta') {
        return t('errorCartaNoEncontrada')
      }
      return t('errorVentaNoExiste')
    case 409:
      if (contexto === 'registrar') {
        return t('errorOfertaInactiva')
      }
      if (/mismo d[ií]a/i.test(delServidor ?? '')) {
        return t('errorSoloMismoDia')
      }
      return delServidor ?? t('errorVentaYaAnulada')
    default:
      return delServidor ?? t('errorEstado', { status: error.status })
  }
}
