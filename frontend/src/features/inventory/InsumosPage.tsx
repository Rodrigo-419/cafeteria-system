// Pantalla del catálogo global de insumos.
//
// El catálogo es global: lo ven Admin y Gerente (`insumos.ver`) y solo lo edita
// el Admin (`insumos.catalogo.editar`). El stock por sucursal se gestiona en la
// pantalla de inventario.
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PencilIcon, PlusIcon, TrashIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AccionesFila } from '@/components/shared/AccionesFila'
import { BarraListado } from '@/components/shared/BarraListado'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { DataTable, type Column } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { useAuth } from '@/lib/auth/useAuth'
import { tienePermiso } from '@/lib/permissions/permissions'
import { InsumoDialog } from './InsumoDialog'
import { ETIQUETA_PRESENTACION, PRESENTACIONES_INSUMO } from './presentacion'
import { mensajeDeError } from './mensajes'
import { useEliminarInsumo, useInsumos } from './queries'
import type { InsumoApi, PresentacionInsumo } from '@/types/api'

const PAGE_SIZE = 20

export function InsumosPage() {
  const { t } = useTranslation('inventario')
  const { t: tComun } = useTranslation('comun')
  const { permisos } = useAuth()
  const puedeEditar = tienePermiso(permisos, 'insumos.catalogo.editar')

  const [page, setPage] = useState(1)
  const [texto, setTexto] = useState('')
  const [q, setQ] = useState('')
  const [presentacion, setPresentacion] = useState<PresentacionInsumo | 'todas'>(
    'todas',
  )
  const [dialogo, setDialogo] = useState<{ insumo: InsumoApi } | 'crear' | null>(
    null,
  )
  const [aEliminar, setAEliminar] = useState<InsumoApi | null>(null)
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null)

  useEffect(() => {
    const temporizador = setTimeout(() => {
      setQ(texto)
      setPage(1)
    }, 300)
    return () => clearTimeout(temporizador)
  }, [texto])

  const filtros = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(q.trim() !== '' ? { q: q.trim() } : {}),
      ...(presentacion !== 'todas' ? { presentacion } : {}),
    }),
    [page, q, presentacion],
  )

  const { data, isLoading, error, refetch } = useInsumos(filtros)
  const eliminar = useEliminarInsumo()

  const columnas: Column<InsumoApi>[] = [
    {
      key: 'nombre',
      header: t('columnaInsumo'),
      cell: (insumo) => <span className="font-medium">{insumo.nombre}</span>,
    },
    {
      key: 'presentacion',
      header: t('columnaPresentacion'),
      cell: (insumo) => t(ETIQUETA_PRESENTACION[insumo.presentacion]),
    },
    ...(puedeEditar
      ? [
          {
            key: 'acciones',
            header: '',
            className: 'text-right',
            cell: (insumo: InsumoApi) => (
              <AccionesFila
                principal={
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDialogo({ insumo })}
                  >
                    <PencilIcon className="size-4" />
                    {t('accionEditar')}
                  </Button>
                }
                acciones={[
                  {
                    etiqueta: t('accionEliminar'),
                    icono: <TrashIcon className="size-4" />,
                    destructiva: true,
                    onSelect: () => {
                      setErrorEliminar(null)
                      setAEliminar(insumo)
                    },
                  },
                ]}
              />
            ),
          } satisfies Column<InsumoApi>,
        ]
      : []),
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('tituloInsumos')}
        description={t('descripcionInsumos')}
      />

      <BarraListado
        busqueda={{
          id: 'insumo-busqueda',
          value: texto,
          onChange: setTexto,
          placeholder: t('placeholderNombreInsumo'),
        }}
        filtrosActivos={presentacion !== 'todas' ? 1 : 0}
        filtros={
          <div className="space-y-2">
            <Label htmlFor="insumo-filtro-presentacion">
              {t('columnaPresentacion')}
            </Label>
            <Select
              value={presentacion}
              onValueChange={(valor) => {
                setPresentacion(valor as PresentacionInsumo | 'todas')
                setPage(1)
              }}
            >
              <SelectTrigger id="insumo-filtro-presentacion">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">{tComun('filtroTodas')}</SelectItem>
                {PRESENTACIONES_INSUMO.map((valor) => (
                  <SelectItem key={valor} value={valor}>
                    {t(ETIQUETA_PRESENTACION[valor])}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
        accionPrimaria={
          puedeEditar ? (
            <Button onClick={() => setDialogo('crear')}>
              <PlusIcon className="size-4" />
              {t('accionNuevoInsumo')}
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columnas}
        data={data?.data ?? []}
        isLoading={isLoading}
        error={error ? mensajeDeError(error, 'insumos', t, tComun) : null}
        onRetry={() => void refetch()}
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.total}
        onPageChange={setPage}
        getRowId={(insumo) => insumo.id}
        emptyTitle={t('vacioSinInsumos')}
        emptyDescription={t('vacioSinInsumosFiltros')}
      />

      {dialogo !== null && (
        <InsumoDialog
          insumo={dialogo === 'crear' ? null : dialogo.insumo}
          onClose={() => setDialogo(null)}
        />
      )}

      {aEliminar && (
        <ConfirmDialog
          open
          onOpenChange={(abierto) => !abierto && setAEliminar(null)}
          title={t('confirmacionEliminarInsumo')}
          description={t('confirmacionEliminarInsumoDescripcion', {
            nombre: aEliminar.nombre,
          })}
          confirmText={t('accionEliminar')}
          destructive
          loading={eliminar.isPending}
          onConfirm={() => {
            setErrorEliminar(null)
            eliminar.mutate(aEliminar.id, {
              onSuccess: () => {
                toast.success(t('toastInsumoEliminado'))
                setAEliminar(null)
              },
              onError: (fallo) =>
                setErrorEliminar(mensajeDeError(fallo, 'eliminar', t, tComun)),
            })
          }}
          onCancel={() => setAEliminar(null)}
        >
          {errorEliminar && (
            <Alert variant="destructive">
              <AlertTitle>{t('alertaNoSePudoEliminar')}</AlertTitle>
              <AlertDescription>{errorEliminar}</AlertDescription>
            </Alert>
          )}
        </ConfirmDialog>
      )}
    </div>
  )
}
