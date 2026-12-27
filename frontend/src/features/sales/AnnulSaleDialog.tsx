import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { BanIcon } from 'lucide-react'
import { mensajeDeError } from './mensajes'
import { useAnularVenta } from './queries'
import type { VentaApi } from '@/types/api'

const MAX_MOTIVO = 200

/**
 * Botón + ConfirmDialog para anular una venta.
 *
 * El backend decide si la anulación procede; la interfaz solo exige un motivo
 * de 1 a 200 caracteres (recortado) y muestra el 403/409 con su mensaje.
 */
interface AnnulSaleDialogProps {
  venta: VentaApi
  /** Control externo del diálogo (p. ej. desde el menú de acciones de la fila). */
  abierto?: boolean
  onAbiertoChange?: (abierto: boolean) => void
  /** Oculta el botón "Anular" cuando la acción vive en un menú "⋯". */
  ocultarBoton?: boolean
}

export function AnnulSaleDialog({
  venta,
  abierto,
  onAbiertoChange,
  ocultarBoton = false,
}: AnnulSaleDialogProps) {
  const { t } = useTranslation('ventas')
  const { t: tComun } = useTranslation('comun')
  const [openInterno, setOpenInterno] = useState(false)
  const open = abierto ?? openInterno
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const anular = useAnularVenta()

  const limpio = motivo.trim()
  const valido = limpio.length >= 1 && limpio.length <= MAX_MOTIVO

  function setOpen(abiertoDialogo: boolean) {
    if (onAbiertoChange) onAbiertoChange(abiertoDialogo)
    else setOpenInterno(abiertoDialogo)
  }

  function cerrar(abiertoDialogo: boolean) {
    setOpen(abiertoDialogo)
    if (!abiertoDialogo) {
      setMotivo('')
      setError(null)
    }
  }

  function confirmar() {
    setError(null)
    anular.mutate(
      { id: venta.id, motivo: limpio },
      {
        onSuccess: () => {
          setMotivo('')
          setOpen(false)
        },
        onError: (fallo) => setError(mensajeDeError(fallo, 'anular', t, tComun)),
      },
    )
  }

  return (
    <>
      {!ocultarBoton && (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <BanIcon className="size-4" />
          {t('anular')}
        </Button>
      )}
      <ConfirmDialog
        open={open}
        onOpenChange={cerrar}
        title={t('anularVenta')}
        description={t('descripcionAnulacion')}
        confirmText={t('anularVenta')}
        destructive
        loading={anular.isPending}
        confirmDisabled={!valido}
        onConfirm={confirmar}
      >
        <div className="space-y-2">
          <Label htmlFor={`motivo-${venta.id}`}>{t('motivoAnulacion')}</Label>
          <Textarea
            id={`motivo-${venta.id}`}
            value={motivo}
            maxLength={MAX_MOTIVO}
            placeholder={t('placeholderMotivo')}
            onChange={(evento) => setMotivo(evento.target.value)}
          />
          <p className="text-right text-xs text-muted-foreground">
            {motivo.length}/{MAX_MOTIVO}
          </p>
          {error && (
            <Alert variant="destructive">
              <AlertTitle>{t('noSePudoAnular')}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>
      </ConfirmDialog>
    </>
  )
}
