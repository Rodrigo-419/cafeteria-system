// Pantalla de alertas de stock (solo lectura).
//
// Las alertas se abren al bajar del mínimo y se cierran al reponer stock o al
// descontinuar el insumo: las gestiona el backend. Aunque el permiso se llame
// `alertas.ver_resolver`, no existe ruta para resolverlas a mano.
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DataTable, type Column } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusPill } from '@/components/shared/StatusPill'
import { useAuth } from '@/lib/auth/useAuth'
import { formatearFechaHora } from '@/lib/format/dates'
import { ETIQUETA_PRESENTACION, formatearCantidad } from './presentacion'
import { mensajeDeError } from './mensajes'
import { useAlertas, useSucursales } from './queries'
import type {
  AlertaStockApi,
  EstadoAlertaStock,
  PresentacionInsumo,
} from '@/types/api'

const PAGE_SIZE = 20

type FiltroEstado = EstadoAlertaStock | 'todas'

export function AlertasPage() {
  const { t } = useTranslation('inventario')
  const { t: tComun } = useTranslation('comun')
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'Admin'

  const [estado, setEstado] = useState<FiltroEstado>('abierta')
  const [sucursalAdmin, setSucursalAdmin] = useState('')
  const [page, setPage] = useState(1)

  const sucursales = useSucursales(esAdmin)

  const filtros = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(estado !== 'todas' ? { estado } : {}),
      ...(esAdmin && sucursalAdmin !== '' ? { sucursalId: sucursalAdmin } : {}),
    }),
    [page, estado, esAdmin, sucursalAdmin],
  )

  const { data, isLoading, error, refetch } = useAlertas(filtros)

  const nombreSucursal = useMemo(() => {
    const mapa = new Map(
      (sucursales.data ?? []).map((sucursal) => [sucursal.id, sucursal.nombre]),
    )
    return (id: string) => mapa.get(id) ?? id
  }, [sucursales.data])

  const columnas: Column<AlertaStockApi>[] = [
    {
      key: 'insumo',
      header: t('columnaInsumo'),
      cell: (alerta) => (
        <span className="font-medium">{alerta.insumoSucursal.insumo.nombre}</span>
      ),
    },
    {
      key: 'presentacion',
      header: t('columnaPresentacion'),
      cell: (alerta) => {
        const clave =
          ETIQUETA_PRESENTACION[
            alerta.insumoSucursal.insumo.presentacion as PresentacionInsumo
          ]
        return clave ? t(clave) : alerta.insumoSucursal.insumo.presentacion
      },
    },
    ...(esAdmin
      ? [
          {
            key: 'sucursal',
            header: tComun('sucursal'),
            cell: (alerta: AlertaStockApi) =>
              nombreSucursal(alerta.insumoSucursal.sucursalId),
          } satisfies Column<AlertaStockApi>,
        ]
      : []),
    {
      key: 'stockActual',
      header: t('columnaStockActual'),
      className: 'text-right tabular-nums',
      cell: (alerta) => formatearCantidad(alerta.insumoSucursal.stockActual),
    },
    {
      key: 'stockMinimo',
      header: t('columnaStockMinimo'),
      className: 'text-right tabular-nums',
      cell: (alerta) => formatearCantidad(alerta.insumoSucursal.stockMinimo),
    },
    {
      key: 'estado',
      header: tComun('estado'),
      cell: (alerta) => (
        <StatusPill tono={alerta.estado === 'abierta' ? 'warning' : 'success'}>
          {t(alerta.estado === 'abierta' ? 'estadoAlertaAbierta' : 'estadoAlertaResuelta')}
        </StatusPill>
      ),
    },
    {
      key: 'createdAt',
      header: t('columnaAbierta'),
      cell: (alerta) => (
        <span className="text-muted-foreground">
          {formatearFechaHora(alerta.createdAt)}
        </span>
      ),
    },
    {
      key: 'fechaResuelta',
      header: t('columnaResuelta'),
      cell: (alerta) => (
        <span className="text-muted-foreground">
          {alerta.fechaResuelta ? formatearFechaHora(alerta.fechaResuelta) : '—'}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('tituloAlertas')}
        description={t('descripcionAlertas')}
      />

      <Card>
        <CardContent className="grid gap-3 pt-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="alertas-estado">{tComun('estado')}</Label>
            <Select
              value={estado}
              onValueChange={(valor) => {
                setEstado(valor as FiltroEstado)
                setPage(1)
              }}
            >
              <SelectTrigger id="alertas-estado">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="abierta">{t('filtroAbiertas')}</SelectItem>
                <SelectItem value="resuelta">{t('filtroResueltas')}</SelectItem>
                <SelectItem value="todas">{tComun('filtroTodas')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {esAdmin && (
            <div className="space-y-2">
              <Label htmlFor="alertas-sucursal">{tComun('sucursal')}</Label>
              <Select
                value={sucursalAdmin}
                onValueChange={(valor) => {
                  setSucursalAdmin(valor)
                  setPage(1)
                }}
              >
                <SelectTrigger id="alertas-sucursal">
                  <SelectValue placeholder={t('placeholderTodasSucursales')} />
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
        </CardContent>
      </Card>

      <DataTable
        columns={columnas}
        data={data?.data ?? []}
        isLoading={isLoading}
        error={error ? mensajeDeError(error, 'alertas', t, tComun) : null}
        onRetry={() => void refetch()}
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.total}
        onPageChange={setPage}
        getRowId={(alerta) => alerta.id}
        emptyTitle={t('vacioSinAlertas')}
        emptyDescription={t('vacioSinAlertasFiltro')}
      />
    </div>
  )
}
