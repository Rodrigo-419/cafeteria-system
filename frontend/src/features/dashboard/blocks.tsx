// Bloques del panel de control.
//
// Cada bloque es autónomo: monta su propia consulta, se habilita solo con su
// permiso y resuelve su propio estado de carga/vacío/error, de modo que el fallo
// de un bloque no rompe el resto del panel. Ningún bloque inventa datos: solo
// muestra lo que devuelven las rutas existentes del backend.
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  BanIcon,
  BanknoteIcon,
  KeyRoundIcon,
  PlusIcon,
  ReceiptIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState } from '@/components/shared/ErrorState'
import { MoneyText } from '@/components/shared/MoneyText'
import { StatCard } from '@/components/shared/StatCard'
import { StatusPill } from '@/components/shared/StatusPill'
import { ApiError } from '@/lib/api/errors'
import { useAuth } from '@/lib/auth/useAuth'
import {
  diaDeNegocioLima,
  formatearFechaHora,
  formatearHora,
} from '@/lib/format/dates'
import { filtrarMenu } from '@/lib/navigation/menu'
import { tienePermiso } from '@/lib/permissions/permissions'
import { SaleStatusBadge } from '@/features/sales/SaleStatusBadge'
import { precioEnCentimos } from '@/features/sales/presentacion'
import {
  ETIQUETA_ESTADO_EQUIPO,
  ORDEN_ESTADOS_EQUIPO,
  TONO_ESTADO_EQUIPO,
} from './presentacion'
import {
  useAlertasAbiertas,
  useAsistenciaAbierta,
  useEquipos,
  useReporteComparativo,
  useVentasDelDia,
} from './queries'

type RecursoPanel =
  | 'recursoVentasDia'
  | 'recursoVentas'
  | 'recursoAlertasStock'
  | 'recursoAsistencia'
  | 'recursoEquipos'
  | 'recursoReporte'

/** Mensaje legible para el error de un bloque, acotado a su recurso. */
function mensajeDeBloque(
  error: unknown,
  recurso: RecursoPanel,
  t: TFunction<'panel'>,
): string {
  const nombreRecurso = t(recurso)
  if (error instanceof ApiError) {
    if (error.status === 403) {
      return t('errorSinPermiso', { recurso: nombreRecurso })
    }
    if (error.status >= 500) {
      return t('errorServidor', { recurso: nombreRecurso })
    }
    return error.mensajes.join(' ') || t('errorConsulta', { recurso: nombreRecurso })
  }
  return t('errorConexion', { recurso: nombreRecurso })
}

interface TarjetaBloqueProps {
  titulo: string
  descripcion?: string
  accion?: React.ReactNode
  children: React.ReactNode
}

/** Tarjeta con cabecera, usada por la mayoría de los bloques del panel. */
function TarjetaBloque({
  titulo,
  descripcion,
  accion,
  children,
}: TarjetaBloqueProps) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>{titulo}</CardTitle>
        {descripcion && <CardDescription>{descripcion}</CardDescription>}
        {accion && <CardAction>{accion}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function EsqueletoLista({ filas = 3 }: { filas?: number }) {
  return (
    <div className="space-y-3" aria-hidden>
      {Array.from({ length: filas }).map((_, indice) => (
        <Skeleton key={indice} className="h-10 w-full" />
      ))}
    </div>
  )
}

function ErrorBloque({
  mensaje,
  onRetry,
}: {
  mensaje: string
  onRetry: () => void
}) {
  const { t } = useTranslation('comun')
  return (
    <div role="alert" className="flex flex-col items-start gap-2 text-sm">
      <p className="text-destructive">{mensaje}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        {t('botonReintentar')}
      </Button>
    </div>
  )
}

/** KPIs de las ventas del día (monto, ticket promedio y anuladas). */
export function ResumenVentasHoy() {
  const { t } = useTranslation('panel')
  const { data, isPending, error, refetch } = useVentasDelDia()

  if (isPending) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((indice) => (
          <Skeleton key={indice} className="h-24 rounded-xl sm:h-32" />
        ))}
      </div>
    )
  }
  if (error) {
    return (
      <ErrorState
        title={t('errorCargarResumen')}
        description={mensajeDeBloque(error, 'recursoVentasDia', t)}
        onRetry={() => void refetch()}
      />
    )
  }

  const ventas = data.data
  const completadas = ventas.filter((venta) => venta.estado === 'completada')
  const totalCentimos = completadas.reduce(
    (acumulado, venta) => acumulado + (precioEnCentimos(venta.total) ?? 0),
    0,
  )
  const ticketPromedio =
    completadas.length > 0
      ? Math.round(totalCentimos / completadas.length)
      : 0
  const anuladas = ventas.length - completadas.length

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      <StatCard
        title={t('ventasHoy')}
        icon={BanknoteIcon}
        value={<MoneyText amountCents={totalCentimos} />}
        hint={t('ventasCompletadas', { count: completadas.length })}
        compacto
      />
      <StatCard
        title={t('ticketPromedio')}
        icon={ReceiptIcon}
        value={<MoneyText amountCents={ticketPromedio} />}
        hint={t('sobreVentasCompletadas')}
        compacto
      />
      <StatCard
        title={t('anuladasHoy')}
        icon={BanIcon}
        value={anuladas}
        tone="default"
        hint={
          anuladas === 0 ? t('ningunaVentaAnulada') : t('ventasAnuladasDelDia')
        }
        compacto
      />
    </div>
  )
}

/** Las ventas más recientes del día. */
export function UltimasVentas() {
  const { t } = useTranslation('panel')
  const { t: tComun } = useTranslation('comun')
  const { data, isPending, error, refetch } = useVentasDelDia()

  return (
    <TarjetaBloque
      titulo={t('ultimasVentas')}
      descripcion={t('movimientosRecientes')}
      accion={
        <Button asChild variant="ghost" size="sm">
          <Link to="/sales">
            {t('verTodas')}
            <ArrowRightIcon />
          </Link>
        </Button>
      }
    >
      {isPending ? (
        <EsqueletoLista />
      ) : error ? (
        <ErrorBloque
          mensaje={mensajeDeBloque(error, 'recursoVentas', t)}
          onRetry={() => void refetch()}
        />
      ) : data.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('sinVentasHoy')}</p>
      ) : (
        <ul className="divide-y">
          {data.data.slice(0, 5).map((venta) => (
            <li
              key={venta.id}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {venta.vendedor.nombre}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatearHora(venta.createdAt)} ·{' '}
                  {tComun('lineas', { count: venta.lineas })}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <SaleStatusBadge estado={venta.estado} />
                <MoneyText
                  amountCents={precioEnCentimos(venta.total) ?? 0}
                  className="text-sm font-semibold tabular-nums"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </TarjetaBloque>
  )
}

/** Alertas de stock abiertas. */
export function AlertasStock() {
  const { t } = useTranslation('panel')
  const { data, isPending, error, refetch } = useAlertasAbiertas()

  return (
    <TarjetaBloque
      titulo={t('alertasStock')}
      descripcion={
        data
          ? t('alertasAbiertas', { count: data.total })
          : t('insumosBajoMinimo')
      }
    >
      {isPending ? (
        <EsqueletoLista />
      ) : error ? (
        <ErrorBloque
          mensaje={mensajeDeBloque(error, 'recursoAlertasStock', t)}
          onRetry={() => void refetch()}
        />
      ) : data.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('sinAlertasAbiertas')}</p>
      ) : (
        <ul className="divide-y">
          {data.data.slice(0, 5).map((alerta) => (
            <li
              key={alerta.id}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {alerta.insumoSucursal.insumo.nombre}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t('stockMinimo', {
                    stock: alerta.insumoSucursal.stockActual,
                    minimo: alerta.insumoSucursal.stockMinimo,
                  })}
                </p>
              </div>
              <StatusPill tono="error">{t('stockBajo')}</StatusPill>
            </li>
          ))}
        </ul>
      )}
    </TarjetaBloque>
  )
}

/** Entradas de asistencia que siguen abiertas (sin salida cerrada). */
export function AsistenciaAbierta() {
  const { t } = useTranslation('panel')
  const { data, isPending, error, refetch } = useAsistenciaAbierta()
  const hoy = diaDeNegocioLima(new Date())
  const deDiasAnteriores = data
    ? data.items.filter(
        (registro) => diaDeNegocioLima(registro.fechaHora) < hoy,
      ).length
    : 0

  return (
    <TarjetaBloque
      titulo={t('personalEnTurno')}
      descripcion={
        data
          ? t('entradasAbiertas', { count: data.total }) +
            (deDiasAnteriores > 0
              ? ` · ${t('diasAnteriores', { count: deDiasAnteriores })}`
              : '')
          : t('entradasSinSalida')
      }
    >
      {isPending ? (
        <EsqueletoLista />
      ) : error ? (
        <ErrorBloque
          mensaje={mensajeDeBloque(error, 'recursoAsistencia', t)}
          onRetry={() => void refetch()}
        />
      ) : data.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('sinEntradasAbiertas')}</p>
      ) : (
        <ul className="divide-y">
          {data.items.slice(0, 5).map((registro) => {
            const esDeHoy = diaDeNegocioLima(registro.fechaHora) === hoy
            return (
              <li
                key={registro.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <p className="truncate text-sm font-medium">
                  {registro.empleado.nombre}
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <p className="text-xs text-muted-foreground">
                    {t('entradaHora', {
                      hora: esDeHoy
                        ? formatearHora(registro.fechaHora)
                        : formatearFechaHora(registro.fechaHora),
                    })}
                  </p>
                  {!esDeHoy && (
                    <StatusPill tono="warning">{t('sinSalida')}</StatusPill>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </TarjetaBloque>
  )
}

/** Conteo de equipos por estado. */
export function EquiposResumen() {
  const { t } = useTranslation('panel')
  const { t: tMenu } = useTranslation('menu')
  const { data, isPending, error, refetch } = useEquipos()

  return (
    <TarjetaBloque
      titulo={tMenu('equipos')}
      descripcion={
        data
          ? t('equiposRegistrados', { count: data.total })
          : t('estadoEquipamiento')
      }
    >
      {isPending ? (
        <EsqueletoLista filas={4} />
      ) : error ? (
        <ErrorBloque
          mensaje={mensajeDeBloque(error, 'recursoEquipos', t)}
          onRetry={() => void refetch()}
        />
      ) : (
        <ul className="space-y-3">
          {ORDEN_ESTADOS_EQUIPO.map((estado) => {
            const cantidad = data.data.filter(
              (equipo) => equipo.estado === estado,
            ).length
            return (
              <li key={estado} className="flex items-center justify-between">
                <StatusPill tono={TONO_ESTADO_EQUIPO[estado]}>
                  {t(ETIQUETA_ESTADO_EQUIPO[estado])}
                </StatusPill>
                <span className="text-sm font-semibold tabular-nums">
                  {cantidad}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </TarjetaBloque>
  )
}

/** Comparativo de ventas e incidencias entre sucursales del día. */
export function ReporteComparativoSucursales() {
  const { t } = useTranslation('panel')
  const { t: tMenu } = useTranslation('menu')
  const { data, isPending, error, refetch } = useReporteComparativo()

  return (
    <TarjetaBloque
      titulo={t('comparativoSucursales')}
      descripcion={t('ventasIncidenciasEstado')}
    >
      {isPending ? (
        <EsqueletoLista filas={4} />
      ) : error ? (
        <ErrorBloque
          mensaje={mensajeDeBloque(error, 'recursoReporte', t)}
          onRetry={() => void refetch()}
        />
      ) : data.sucursales.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('sinSucursalesComparar')}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('columnaSucursal')}</TableHead>
              <TableHead className="text-right">{tMenu('ventas')}</TableHead>
              <TableHead className="text-right">{t('columnaTickets')}</TableHead>
              <TableHead className="text-right">{t('columnaTicketProm')}</TableHead>
              <TableHead className="text-right">{tMenu('alertas')}</TableHead>
              <TableHead className="text-right">{t('columnaEnTurno')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.sucursales.map((fila) => (
              <TableRow key={fila.sucursalId}>
                <TableCell className="font-medium">
                  {fila.sucursalNombre}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  <MoneyText
                    amountCents={precioEnCentimos(fila.ventas.total) ?? 0}
                  />
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {fila.ventas.cantidad}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {fila.ventas.ticketPromedio === null ? (
                    '—'
                  ) : (
                    <MoneyText
                      amountCents={
                        precioEnCentimos(fila.ventas.ticketPromedio) ?? 0
                      }
                    />
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {fila.estadoActual.insumosConAlertaAbierta}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {fila.estadoActual.entradasAbiertas}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </TarjetaBloque>
  )
}

/**
 * Accesos directos del panel: acciones de ventas permitidas y, si además hay
 * permiso de marcación y sesión con sucursal, el atajo al terminal de
 * asistencia (misma condición que la ruta, sin duplicar reglas por rol).
 */
export function AccesosRapidos() {
  const { t } = useTranslation('panel')
  const { t: tVentas } = useTranslation('ventas')
  const { permisos, usuario } = useAuth()
  const puedeRegistrar = tienePermiso(permisos, 'ventas.registrar')
  const puedeVer = tienePermiso(permisos, 'ventas.ver')
  const puedeMarcar =
    tienePermiso(permisos, 'asistencia.marcar') && usuario?.sucursalId != null

  if (!puedeRegistrar && !puedeVer && !puedeMarcar) {
    return null
  }

  return (
    <div className="flex items-center gap-2">
      {puedeRegistrar && (
        <Button asChild>
          <Link to="/sales/nueva">
            <PlusIcon />
            {tVentas('nuevaVenta')}
          </Link>
        </Button>
      )}
      {puedeVer && (
        <Button asChild variant="outline">
          <Link to="/sales">{tVentas('verVentas')}</Link>
        </Button>
      )}
      {puedeMarcar && (
        <Button asChild variant="outline">
          <Link to="/attendance/terminal">
            <KeyRoundIcon />
            {t('marcarAsistencia')}
          </Link>
        </Button>
      )}
    </div>
  )
}

/** Estado vacío del panel cuando no hay ningún permiso de resumen. */
export function SinResumen() {
  const { t } = useTranslation('panel')
  return (
    <EmptyState
      title={t('sinInformacionPerfil')}
      description={t('sinPermisosResumen')}
    />
  )
}

/** Estado vacío del panel cuando el usuario no tiene ninguna sección asignada. */
export function SinModulos() {
  const { t } = useTranslation('panel')
  return (
    <EmptyState
      title={t('sinModulosAsignados')}
      description={t('sinAccesoSecciones')}
    />
  )
}

/**
 * Tarjetas con las secciones que el usuario puede usar, reutilizando la misma
 * definición del menú lateral (`filtrarMenu`) para no duplicar reglas. Así el
 * panel nunca queda vacío para un usuario con pocos permisos.
 */
export function AccesosDisponibles() {
  const { t } = useTranslation('panel')
  const { t: tMenu } = useTranslation('menu')
  const { permisos, usuario } = useAuth()
  const secciones = filtrarMenu(permisos, usuario?.sucursalId).filter(
    (item) => item.to !== '/',
  )

  if (secciones.length === 0) {
    return null
  }

  return (
    <TarjetaBloque
      titulo={t('accesosDisponibles')}
      descripcion={t('seccionesHabilitadas')}
    >
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {secciones.map((seccion) => (
          <li key={seccion.to}>
            <Link
              to={seccion.to}
              className="flex items-center justify-between gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {tMenu(seccion.clave)}
              <ArrowRightIcon className="size-4 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </TarjetaBloque>
  )
}
