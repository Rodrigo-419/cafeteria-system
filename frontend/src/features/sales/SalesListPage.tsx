import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PlusIcon } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { MoneyText } from '@/components/shared/MoneyText'
import { AccionesFila } from '@/components/shared/AccionesFila'
import { BarraListado } from '@/components/shared/BarraListado'
import { DataTable, type Column } from '@/components/shared/DataTable'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/lib/auth/useAuth'
import { tienePermiso } from '@/lib/permissions/permissions'
import { formatearFechaHora } from '@/lib/format/dates'
import { precioEnCentimos, ETIQUETA_METODO } from './presentacion'
import { SaleStatusBadge } from './SaleStatusBadge'
import { AnnulSaleDialog } from './AnnulSaleDialog'
import { mensajeDeError } from './mensajes'
import { useSucursales, useVentas } from './queries'
import { BotonExportar } from '@/features/exports/BotonExportar'
import type { EstadoVenta, MetodoPagoVenta, VentaApi } from '@/types/api'

const PAGE_SIZE = 20

type FiltroEstado = EstadoVenta | 'todas'
type FiltroMetodo = MetodoPagoVenta | 'todos'

/**
 * Acciones de una fila de ventas: "Ver" visible y "Anular" (destructiva) dentro
 * del menú "⋯", con el diálogo de confirmación que ya exige el motivo.
 */
function AccionesVenta({
  venta,
  puedeAnular,
}: {
  venta: VentaApi
  puedeAnular: boolean
}) {
  const { t } = useTranslation('ventas')
  const { t: tComun } = useTranslation('comun')
  const [anularAbierto, setAnularAbierto] = useState(false)
  const puedeAnularEsta = puedeAnular && venta.estado === 'completada'

  return (
    <>
      <AccionesFila
        etiquetaMenu={tComun('masAcciones')}
        principal={
          <Button variant="ghost" size="sm" asChild>
            <Link to={`/sales/${venta.id}`}>{tComun('botonVer')}</Link>
          </Button>
        }
        acciones={
          puedeAnularEsta
            ? [
                {
                  etiqueta: t('anularVenta'),
                  destructiva: true,
                  onSelect: () => setAnularAbierto(true),
                },
              ]
            : []
        }
      />
      {puedeAnularEsta && (
        <AnnulSaleDialog
          venta={venta}
          abierto={anularAbierto}
          onAbiertoChange={setAnularAbierto}
          ocultarBoton
        />
      )}
    </>
  )
}

export function SalesListPage() {
  const { t } = useTranslation('ventas')
  const { t: tComun } = useTranslation('comun')
  const { t: tMenu } = useTranslation('menu')
  const { usuario, permisos } = useAuth()
  const esAdmin = usuario?.rol === 'Admin'
  const puedeRegistrar = tienePermiso(permisos, 'ventas.registrar')
  const puedeAnular = tienePermiso(permisos, 'ventas.anular')

  const [page, setPage] = useState(1)
  const [estado, setEstado] = useState<FiltroEstado>('todas')
  const [metodoPago, setMetodoPago] = useState<FiltroMetodo>('todos')
  const [fecha, setFecha] = useState('')
  const [sucursalId, setSucursalId] = useState('todas')

  const sucursales = useSucursales(esAdmin)

  const filtros = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(estado !== 'todas' ? { estado } : {}),
      ...(metodoPago !== 'todos' ? { metodoPago } : {}),
      ...(fecha !== '' ? { fecha } : {}),
      ...(esAdmin && sucursalId !== 'todas' ? { sucursalId } : {}),
    }),
    [page, estado, metodoPago, fecha, sucursalId, esAdmin],
  )

  const { data, isLoading, error, refetch } = useVentas(filtros)

  function reiniciarPagina() {
    setPage(1)
  }

  const columnas: Column<VentaApi>[] = [
    {
      key: 'fecha',
      header: t('columnaFechaHora'),
      cell: (venta) => formatearFechaHora(venta.createdAt),
    },
    {
      key: 'vendedor',
      header: t('columnaRegistro'),
      cell: (venta) => venta.vendedor.nombre,
    },
    {
      key: 'lineas',
      header: tComun('lineasTitulo'),
      cell: (venta) => venta.lineas,
    },
    {
      key: 'metodoPago',
      header: t('columnaPago'),
      cell: (venta) => t(ETIQUETA_METODO[venta.metodoPago]),
    },
    {
      key: 'total',
      header: tComun('total'),
      cell: (venta) => (
        <MoneyText amountCents={precioEnCentimos(venta.total) ?? 0} />
      ),
    },
    {
      key: 'estado',
      header: tComun('estado'),
      cell: (venta) => <SaleStatusBadge estado={venta.estado} />,
    },
    {
      key: 'acciones',
      header: '',
      className: 'text-right',
      cell: (venta) => (
        <AccionesVenta venta={venta} puedeAnular={puedeAnular} />
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={tMenu('ventas')}
        description={t('descripcionListado')}
      />

      <BarraListado
        filtrosActivos={
          Number(estado !== 'todas') +
          Number(metodoPago !== 'todos') +
          Number(fecha !== '') +
          Number(esAdmin && sucursalId !== 'todas')
        }
        filtros={
          <>
            <div className="space-y-2">
              <Label htmlFor="filtro-estado">{tComun('estado')}</Label>
              <Select
                value={estado}
                onValueChange={(valor) => {
                  setEstado(valor as FiltroEstado)
                  reiniciarPagina()
                }}
              >
                <SelectTrigger id="filtro-estado">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">{tComun('filtroTodas')}</SelectItem>
                  <SelectItem value="completada">
                    {t('filtroCompletadas')}
                  </SelectItem>
                  <SelectItem value="anulada">{t('filtroAnuladas')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filtro-metodo">{tComun('metodoPago')}</Label>
              <Select
                value={metodoPago}
                onValueChange={(valor) => {
                  setMetodoPago(valor as FiltroMetodo)
                  reiniciarPagina()
                }}
              >
                <SelectTrigger id="filtro-metodo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">{tComun('filtroTodos')}</SelectItem>
                  <SelectItem value="efectivo">{t('metodoEfectivo')}</SelectItem>
                  <SelectItem value="tarjeta">{t('metodoTarjeta')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filtro-fecha">{tComun('fecha')}</Label>
              <Input
                id="filtro-fecha"
                type="date"
                value={fecha}
                onChange={(evento) => {
                  setFecha(evento.target.value)
                  reiniciarPagina()
                }}
              />
            </div>

            {esAdmin && (
              <div className="space-y-2">
                <Label htmlFor="filtro-sucursal">{tComun('sucursal')}</Label>
                <Select
                  value={sucursalId}
                  onValueChange={(valor) => {
                    setSucursalId(valor)
                    reiniciarPagina()
                  }}
                >
                  <SelectTrigger id="filtro-sucursal">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">{tComun('filtroTodas')}</SelectItem>
                    {(sucursales.data ?? []).map((sucursal) => (
                      <SelectItem key={sucursal.id} value={sucursal.id}>
                        {sucursal.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </>
        }
        accionPrimaria={
          <div className="flex flex-wrap items-center gap-2">
            <BotonExportar conjunto="ventas" desde={fecha} hasta={fecha} />
            {puedeRegistrar && (
              <Button asChild>
                <Link to="/sales/nueva">
                  <PlusIcon className="size-4" />
                  {t('nuevaVenta')}
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <DataTable
        columns={columnas}
        data={data?.data ?? []}
        isLoading={isLoading}
        error={error ? mensajeDeError(error, 'listar', t, tComun) : null}
        onRetry={() => void refetch()}
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.total}
        onPageChange={setPage}
        getRowId={(venta) => venta.id}
        emptyTitle={t('sinVentas')}
        emptyDescription={t('sinVentasFiltros')}
      />
    </div>
  )
}
