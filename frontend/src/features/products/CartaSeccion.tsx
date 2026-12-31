// Sección "Carta por sucursal": precios y estado de cada variante de producto en
// una sucursal concreta.
//
// - Empleado: solo consulta (el backend solo le devuelve ofertas activas).
// - Gerente: gestiona precios de su propia sucursal (`productos.precio.editar`).
// - Admin: puede consultar cualquier sucursal, pero no editar precios.
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PencilIcon, PlusIcon } from 'lucide-react'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { AccionesFila } from '@/components/shared/AccionesFila'
import { BarraListado } from '@/components/shared/BarraListado'
import { DataTable, type Column } from '@/components/shared/DataTable'
import { EmptyState } from '@/components/shared/EmptyState'
import { MoneyText } from '@/components/shared/MoneyText'
import { useAuth } from '@/lib/auth/useAuth'
import { tienePermiso } from '@/lib/permissions/permissions'
import { EstadoOfertaBadge } from './EstadoOfertaBadge'
import { OfertaDialog } from './OfertaDialog'
import { mensajeDeError } from './mensajes'
import { precioEnCentimos } from './presentacion'
import { useCartaSucursal, useSucursales } from './queries'
import type { CartaOferta, EstadoOferta } from '@/types/api'

type FiltroEstado = EstadoOferta | 'todas'

export function CartaSeccion() {
  const { t } = useTranslation('productos')
  const { t: tComun } = useTranslation('comun')
  const { usuario, permisos } = useAuth()
  const esAdmin = usuario?.rol === 'Admin'
  const puedeEditarPrecio = tienePermiso(permisos, 'productos.precio.editar')

  const [sucursalAdmin, setSucursalAdmin] = useState('')
  const [estado, setEstado] = useState<FiltroEstado>('todas')
  const [dialogo, setDialogo] = useState<
    { oferta: CartaOferta } | 'crear' | null
  >(null)

  const sucursalId = esAdmin
    ? sucursalAdmin || null
    : (usuario?.sucursalId ?? null)
  const sucursales = useSucursales(esAdmin)
  const { data, isLoading, error, refetch } = useCartaSucursal(
    sucursalId,
    estado,
  )

  const mostrarFiltroEstado = esAdmin || puedeEditarPrecio

  const columnas: Column<CartaOferta>[] = useMemo(
    () => [
      {
        key: 'producto',
        header: t('columnaProducto'),
        cell: (fila) => (
          <span className="font-medium">{fila.producto.nombre}</span>
        ),
      },
      {
        key: 'categoria',
        header: t('columnaCategoria'),
        cell: (fila) => fila.producto.categoria.nombre,
      },
      {
        key: 'variante',
        header: t('columnaVariante'),
        cell: (fila) => fila.variante.nombre,
      },
      {
        key: 'precio',
        header: t('columnaPrecio'),
        cell: (fila) => (
          <MoneyText amountCents={precioEnCentimos(fila.precio)} />
        ),
      },
      {
        key: 'estado',
        header: tComun('estado'),
        cell: (fila) => <EstadoOfertaBadge estado={fila.estado} />,
      },
      ...(puedeEditarPrecio
        ? [
            {
              key: 'acciones',
              header: '',
              className: 'text-right',
              cell: (fila: CartaOferta) => (
                <AccionesFila
                  principal={
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDialogo({ oferta: fila })}
                    >
                      <PencilIcon className="size-4" />
                      {t('accionEditarPrecio')}
                    </Button>
                  }
                />
              ),
            } satisfies Column<CartaOferta>,
          ]
        : []),
    ],
    [puedeEditarPrecio, t, tComun],
  )

  return (
    <div className="space-y-4">
      <BarraListado
        filtrosVisibles={
          esAdmin ? (
            <div className="space-y-2">
              <Label htmlFor="carta-sucursal">{tComun('sucursal')}</Label>
              <Select value={sucursalAdmin} onValueChange={setSucursalAdmin}>
                <SelectTrigger id="carta-sucursal">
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
          ) : undefined
        }
        filtros={
          mostrarFiltroEstado ? (
            <div className="space-y-2">
              <Label htmlFor="carta-estado">{tComun('estado')}</Label>
              <Select
                value={estado}
                onValueChange={(valor) => setEstado(valor as FiltroEstado)}
              >
                <SelectTrigger id="carta-estado">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">{t('filtroTodos')}</SelectItem>
                  <SelectItem value="activo">{t('filtroActivos')}</SelectItem>
                  <SelectItem value="inactivo">{t('filtroInactivos')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : undefined
        }
        filtrosActivos={estado !== 'todas' ? 1 : 0}
        accionPrimaria={
          puedeEditarPrecio && sucursalId ? (
            <Button onClick={() => setDialogo('crear')}>
              <PlusIcon className="size-4" />
              {t('accionAnadirCarta')}
            </Button>
          ) : undefined
        }
      />

      {sucursalId === null ? (
        <EmptyState
          title={t('vacioSeleccionaSucursalTitulo')}
          description={t('vacioSeleccionaSucursalDescripcion')}
        />
      ) : (
        <DataTable
          columns={columnas}
          data={data ?? []}
          isLoading={isLoading}
          error={error ? mensajeDeError(error, 'carta', t, tComun) : null}
          onRetry={() => void refetch()}
          getRowId={(fila) => fila.id}
          emptyTitle={t('vacioSinPreciosCarta')}
          emptyDescription={t('vacioSinPreciosCartaDescripcion')}
        />
      )}

      {dialogo !== null && sucursalId && (
        <OfertaDialog
          sucursalId={sucursalId}
          oferta={dialogo === 'crear' ? null : dialogo.oferta}
          onClose={() => setDialogo(null)}
        />
      )}
    </div>
  )
}
