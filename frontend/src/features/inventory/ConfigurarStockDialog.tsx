// Diálogo para dar de alta un insumo en una sucursal o ajustar su stock mínimo
// y estado (PUT, que hace upsert). En modo edición el insumo queda fijo; en
// modo alta se elige del catálogo global.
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ETIQUETA_ESTADO_STOCK,
  ETIQUETA_PRESENTACION,
  formatearCantidad,
  validarCantidad,
} from './presentacion'
import { mensajeDeError } from './mensajes'
import { useConfigurarStock, useInsumosDisponibles } from './queries'
import type { EstadoStockInsumo, StockInsumoApi } from '@/types/api'

interface ConfigurarStockDialogProps {
  sucursalId: string
  stock?: StockInsumoApi | null
  onClose: () => void
}

export function ConfigurarStockDialog({
  sucursalId,
  stock,
  onClose,
}: ConfigurarStockDialogProps) {
  const { t } = useTranslation('inventario')
  const { t: tComun } = useTranslation('comun')
  const esEdicion = stock != null
  const [insumoId, setInsumoId] = useState(stock?.insumoId ?? '')
  const [minimoTexto, setMinimoTexto] = useState(stock?.stockMinimo ?? '0')
  const [estado, setEstado] = useState<EstadoStockInsumo>(stock?.estado ?? 'activo')
  const [error, setError] = useState<string | null>(null)

  const insumos = useInsumosDisponibles()
  const configurar = useConfigurarStock()

  const resultado = validarCantidad(
    minimoTexto,
    { estrictoPositivo: false },
    t,
  )
  const valido = insumoId !== '' && resultado.valida

  function guardar() {
    if (!valido || !resultado.valida) return
    setError(null)
    configurar.mutate(
      {
        sucursalId,
        insumoId,
        entrada: { stockMinimo: resultado.valor, estado },
      },
      {
        onSuccess: () => {
          toast.success(
            t(esEdicion ? 'toastStockConfigurado' : 'toastInsumoAnadidoSucursal'),
          )
          onClose()
        },
        onError: (fallo: unknown) =>
          setError(mensajeDeError(fallo, 'configurar', t, tComun)),
      },
    )
  }

  const insumoSeleccionado = stock?.insumo

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t(esEdicion ? 'tituloConfigurarStock' : 'tituloAnadirInsumoSucursal')}
          </DialogTitle>
          <DialogDescription>
            {t(
              esEdicion
                ? 'descripcionConfigurarStock'
                : 'descripcionAnadirInsumoSucursal',
            )}
          </DialogDescription>
        </DialogHeader>
        <form
          id="form-stock"
          className="space-y-4"
          onSubmit={(evento) => {
            evento.preventDefault()
            guardar()
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="stock-insumo">{t('columnaInsumo')}</Label>
            {esEdicion && insumoSeleccionado ? (
              <Input
                id="stock-insumo"
                value={`${insumoSeleccionado.nombre} (${t(ETIQUETA_PRESENTACION[insumoSeleccionado.presentacion])})`}
                readOnly
              />
            ) : (
              <Select value={insumoId} onValueChange={setInsumoId}>
                <SelectTrigger id="stock-insumo">
                  <SelectValue placeholder={t('placeholderSeleccionaInsumo')} />
                </SelectTrigger>
                <SelectContent>
                  {(insumos.data?.data ?? []).map((insumo) => (
                    <SelectItem key={insumo.id} value={insumo.id}>
                      {insumo.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {esEdicion && stock && (
            <p className="text-sm text-muted-foreground">
              {t('stockActual', { cantidad: formatearCantidad(stock.stockActual) })}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="stock-minimo">{t('columnaStockMinimo')}</Label>
            <Input
              id="stock-minimo"
              value={minimoTexto}
              inputMode="decimal"
              onChange={(evento) => setMinimoTexto(evento.target.value)}
            />
            {!resultado.valida && (
              <p className="text-sm text-destructive">{resultado.mensaje}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="stock-estado">{tComun('estado')}</Label>
            <Select
              value={estado}
              onValueChange={(valor) => setEstado(valor as EstadoStockInsumo)}
            >
              <SelectTrigger id="stock-estado">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="activo">
                  {t(ETIQUETA_ESTADO_STOCK.activo)}
                </SelectItem>
                <SelectItem value="descontinuado">
                  {t(ETIQUETA_ESTADO_STOCK.descontinuado)}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertTitle>{t('alertaNoSePudoGuardar')}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </form>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={configurar.isPending}
          >
            {tComun('botonCancelar')}
          </Button>
          <Button
            type="submit"
            form="form-stock"
            disabled={configurar.isPending || !valido}
          >
            {configurar.isPending ? t('guardando') : tComun('botonGuardar')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
