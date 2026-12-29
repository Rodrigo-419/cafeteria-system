// Diálogo para registrar una entrada de stock de un insumo en una sucursal.
// En modo fila el insumo viene fijo; en modo cabecera se elige entre los insumos
// activos de la sucursal. Solo se envían los campos que soporta el backend
// (cantidad y motivo opcional); la respuesta trae la fila actualizada.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ETIQUETA_PRESENTACION,
  LARGO_MOTIVO_ENTRADA,
  formatearCantidad,
  validarCantidad,
} from './presentacion'
import { mensajeDeError } from './mensajes'
import { LIMITE_RESUMEN, useRegistrarEntrada, useStock } from './queries'
import type { StockInsumoApi } from '@/types/api'

interface EntradaDialogProps {
  sucursalId: string
  stock?: StockInsumoApi | null
  onClose: () => void
}

export function EntradaDialog({ sucursalId, stock, onClose }: EntradaDialogProps) {
  const { t } = useTranslation('inventario')
  const { t: tComun } = useTranslation('comun')
  const [insumoId, setInsumoId] = useState(stock?.insumoId ?? '')
  const [cantidad, setCantidad] = useState('')
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState<string | null>(null)

  const disponibles = useStock(sucursalId, {
    page: 1,
    limit: LIMITE_RESUMEN,
  })
  const registrar = useRegistrarEntrada()

  const opciones = (disponibles.data?.data ?? []).filter(
    (fila) => fila.estado === 'activo',
  )
  const seleccionado: StockInsumoApi | undefined =
    stock ?? opciones.find((fila) => fila.insumoId === insumoId)
  const resultado = validarCantidad(cantidad, { estrictoPositivo: true }, t)
  const valido = insumoId !== '' && resultado.valida

  function guardar() {
    if (!valido || !resultado.valida) return
    setError(null)
    const motivoLimpio = motivo.trim()
    registrar.mutate(
      {
        sucursalId,
        insumoId,
        entrada: {
          cantidad: resultado.valor,
          ...(motivoLimpio !== '' ? { motivo: motivoLimpio } : {}),
        },
      },
      {
        onSuccess: () => {
          toast.success(t('toastEntradaRegistrada'))
          onClose()
        },
        onError: (fallo: unknown) =>
          setError(mensajeDeError(fallo, 'entrada', t, tComun)),
      },
    )
  }

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('tituloRegistrarEntrada')}</DialogTitle>
          <DialogDescription>{t('descripcionRegistrarEntrada')}</DialogDescription>
        </DialogHeader>
        <form
          id="form-entrada"
          className="space-y-4"
          onSubmit={(evento) => {
            evento.preventDefault()
            guardar()
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="entrada-insumo">{t('columnaInsumo')}</Label>
            {stock ? (
              <Input
                id="entrada-insumo"
                value={`${stock.insumo.nombre} (${t(ETIQUETA_PRESENTACION[stock.insumo.presentacion])})`}
                readOnly
              />
            ) : (
              <Select value={insumoId} onValueChange={setInsumoId}>
                <SelectTrigger id="entrada-insumo">
                  <SelectValue placeholder={t('placeholderSeleccionaInsumo')} />
                </SelectTrigger>
                <SelectContent>
                  {opciones.map((fila) => (
                    <SelectItem key={fila.insumoId} value={fila.insumoId}>
                      {fila.insumo.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {seleccionado && (
            <p className="text-sm text-muted-foreground">
              {t('infoPresentacionStockActual', {
                presentacion: t(
                  ETIQUETA_PRESENTACION[seleccionado.insumo.presentacion],
                ),
                cantidad: formatearCantidad(seleccionado.stockActual),
              })}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="entrada-cantidad">{t('cantidadRecibida')}</Label>
            <Input
              id="entrada-cantidad"
              value={cantidad}
              inputMode="decimal"
              onChange={(evento) => setCantidad(evento.target.value)}
            />
            {!resultado.valida && (
              <p className="text-sm text-destructive">{resultado.mensaje}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="entrada-motivo">{t('motivoOpcional')}</Label>
            <Textarea
              id="entrada-motivo"
              value={motivo}
              maxLength={LARGO_MOTIVO_ENTRADA}
              onChange={(evento) => setMotivo(evento.target.value)}
            />
            <p className="text-right text-xs text-muted-foreground">
              {motivo.length}/{LARGO_MOTIVO_ENTRADA}
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertTitle>{t('alertaNoSePudoRegistrar')}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </form>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={registrar.isPending}
          >
            {tComun('botonCancelar')}
          </Button>
          <Button
            type="submit"
            form="form-entrada"
            disabled={registrar.isPending || !valido}
          >
            {registrar.isPending ? t('registrando') : t('accionRegistrarEntrada')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
