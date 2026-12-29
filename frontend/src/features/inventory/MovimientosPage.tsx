// Historial de movimientos de stock de una sucursal (solo lectura).
//
// La `cantidad` de un movimiento es la VARIACIÓN (puede ser negativa): entrada
// suma, ajuste puede subir o bajar. El backend no embebe el insumo ni el
// usuario, así que el nombre del insumo se resuelve cruzando `insumoSucursalId`
// con el stock de la sucursal; el usuario solo está como id.
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DataTable, type Column } from '@/components/shared/DataTable'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusPill, type TonoStatusPill } from '@/components/shared/StatusPill'
import type { ClaveInventario } from '@/i18n/types'
import { useAuth } from '@/lib/auth/useAuth'
import { formatearFechaHora } from '@/lib/format/dates'
import { VariacionStock } from './VariacionStock'
import { mensajeDeError } from './mensajes'
import { LIMITE_RESUMEN, useMovimientos, useStock, useSucursales } from './queries'
import type { MovimientoInventarioApi, TipoMovimientoInventario } from '@/types/api'

const PAGE_SIZE = 20

const ETIQUETA_TIPO: Record<TipoMovimientoInventario, ClaveInventario> = {
  entrada: 'tipoEntrada',
  ajuste: 'tipoAjuste',
}

const TONO_TIPO: Record<TipoMovimientoInventario, TonoStatusPill> = {
  entrada: 'success',
  ajuste: 'info',
}

export function MovimientosPage() {
  const { t } = useTranslation('inventario')
  const { t: tComun } = useTranslation('comun')
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'Admin'

  const [sucursalAdmin, setSucursalAdmin] = useState('')
  const [insumoId, setInsumoId] = useState('todos')
  const [tipo, setTipo] = useState<TipoMovimientoInventario | 'todos'>('todos')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [page, setPage] = useState(1)

  const sucursalId = esAdmin
    ? sucursalAdmin || null
    : (usuario?.sucursalId ?? null)
  const sucursales = useSucursales(esAdmin)

  const stock = useStock(sucursalId, { page: 1, limit: LIMITE_RESUMEN })

  const filtros = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(insumoId !== 'todos' ? { insumoId } : {}),
      ...(tipo !== 'todos' ? { tipo } : {}),
      ...(desde !== '' ? { desde } : {}),
      ...(hasta !== '' ? { hasta } : {}),
    }),
    [page, insumoId, tipo, desde, hasta],
  )

  const movimientos = useMovimientos(sucursalId, filtros)

  const { nombrePorInsumoSucursal, opcionesInsumo } = useMemo(() => {
    const nombres = new Map<string, string>()
    const opciones = new Map<string, string>()
    for (const fila of stock.data?.data ?? []) {
      nombres.set(fila.id, fila.insumo.nombre)
      opciones.set(fila.insumoId, fila.insumo.nombre)
    }
    return {
      nombrePorInsumoSucursal: nombres,
      opcionesInsumo: [...opciones.entries()]
        .map(([id, nombre]) => ({ id, nombre }))
        .sort((a, b) => a.nombre.localeCompare(b.nombre)),
    }
  }, [stock.data])

  function reiniciar(accion: () => void) {
    accion()
    setPage(1)
  }

  const columnas: Column<MovimientoInventarioApi>[] = [
    {
      key: 'createdAt',
      header: tComun('fecha'),
      cell: (fila) => formatearFechaHora(fila.createdAt),
    },
    {
      key: 'insumo',
      header: t('columnaInsumo'),
      cell: (fila) =>
        nombrePorInsumoSucursal.get(fila.insumoSucursalId) ?? '—',
    },
    {
      key: 'tipo',
      header: t('columnaTipo'),
      cell: (fila) => (
        <StatusPill tono={TONO_TIPO[fila.tipo]}>
          {t(ETIQUETA_TIPO[fila.tipo])}
        </StatusPill>
      ),
    },
    {
      key: 'cantidad',
      header: t('columnaVariacion'),
      className: 'text-right',
      cell: (fila) => (
        <div className="flex justify-end">
          <VariacionStock cantidad={fila.cantidad} />
        </div>
      ),
    },
    {
      key: 'motivo',
      header: t('columnaMotivo'),
      cell: (fila) => fila.motivo,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('tituloMovimientos')}
        description={t('descripcionMovimientos')}
      />

      <Card>
        <CardContent className="grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-5">
          {esAdmin && (
            <div className="space-y-2">
              <Label htmlFor="movimientos-sucursal">{tComun('sucursal')}</Label>
              <Select
                value={sucursalAdmin}
                onValueChange={(valor) =>
                  reiniciar(() => setSucursalAdmin(valor))
                }
              >
                <SelectTrigger id="movimientos-sucursal">
                  <SelectValue placeholder={t('placeholderSeleccionaSucursal')} />
                </SelectTrigger>
                <SelectContent>
                  {(sucursales.data ?? []).map((sucursal) => (
                    <SelectItem key={sucursal.id} value={sucursal.id}>
                      {sucursal.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="movimientos-insumo">{t('columnaInsumo')}</Label>
            <Select
              value={insumoId}
              onValueChange={(valor) => reiniciar(() => setInsumoId(valor))}
            >
              <SelectTrigger id="movimientos-insumo">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">{tComun('filtroTodos')}</SelectItem>
                {opcionesInsumo.map((opcion) => (
                  <SelectItem key={opcion.id} value={opcion.id}>
                    {opcion.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="movimientos-tipo">{t('columnaTipo')}</Label>
            <Select
              value={tipo}
              onValueChange={(valor) =>
                reiniciar(() =>
                  setTipo(valor as TipoMovimientoInventario | 'todos'),
                )
              }
            >
              <SelectTrigger id="movimientos-tipo">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">{tComun('filtroTodos')}</SelectItem>
                <SelectItem value="entrada">{t(ETIQUETA_TIPO.entrada)}</SelectItem>
                <SelectItem value="ajuste">{t(ETIQUETA_TIPO.ajuste)}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="movimientos-desde">{t('filtroDesde')}</Label>
            <Input
              id="movimientos-desde"
              type="date"
              value={desde}
              onChange={(evento) =>
                reiniciar(() => setDesde(evento.target.value))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="movimientos-hasta">{t('filtroHasta')}</Label>
            <Input
              id="movimientos-hasta"
              type="date"
              value={hasta}
              onChange={(evento) =>
                reiniciar(() => setHasta(evento.target.value))
              }
            />
          </div>
        </CardContent>
      </Card>

      {sucursalId === null ? (
        <EmptyState
          title={t('vacioSeleccionaSucursal')}
          description={t('vacioSeleccionaSucursalMovimientos')}
        />
      ) : (
        <DataTable
          columns={columnas}
          data={movimientos.data?.data ?? []}
          isLoading={movimientos.isLoading}
          error={
            movimientos.error
              ? mensajeDeError(movimientos.error, 'movimiento', t, tComun)
              : null
          }
          onRetry={() => void movimientos.refetch()}
          page={page}
          pageSize={PAGE_SIZE}
          total={movimientos.data?.total}
          onPageChange={setPage}
          getRowId={(fila) => fila.id}
          emptyTitle={t('vacioSinMovimientos')}
          emptyDescription={t('vacioSinMovimientosFiltros')}
        />
      )}
    </div>
  )
}
