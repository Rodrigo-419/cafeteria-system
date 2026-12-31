// Sección "Catálogo" de la pantalla de productos: gestión del catálogo global
// (productos, categorías y variantes). Todo es de alcance del Admin por el
// permiso `productos.catalogo.editar`; el backend valida igualmente cada acción.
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AccionesFila } from '@/components/shared/AccionesFila'
import { BarraListado } from '@/components/shared/BarraListado'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { DataTable, type Column } from '@/components/shared/DataTable'
import { useAuth } from '@/lib/auth/useAuth'
import { tienePermiso } from '@/lib/permissions/permissions'
import {
  CategoriaDialog,
  ProductoDialog,
  VarianteDialog,
} from './CatalogoDialogos'
import { esVarianteBase } from './presentacion'
import { mensajeDeError } from './mensajes'
import {
  useCategorias,
  useEliminarCategoria,
  useEliminarProducto,
  useEliminarVariante,
  useProductos,
  useVariantes,
} from './queries'
import type {
  CategoriaProductoApi,
  ProductoApi,
  VarianteApi,
} from '@/types/api'

const PAGE_SIZE = 20

/** Confirmación de borrado reutilizable con el mensaje de error del servidor. */
function DialogoEliminar({
  titulo,
  descripcion,
  error,
  pendiente,
  onCerrar,
  onConfirmar,
}: {
  titulo: string
  descripcion: string
  error: string | null
  pendiente: boolean
  onCerrar: () => void
  onConfirmar: () => void
}) {
  const { t } = useTranslation('productos')
  return (
    <ConfirmDialog
      open
      onOpenChange={(abierto) => !abierto && onCerrar()}
      title={titulo}
      description={descripcion}
      confirmText={t('accionEliminar')}
      destructive
      loading={pendiente}
      onConfirm={onConfirmar}
      onCancel={onCerrar}
    >
      {error && (
        <Alert variant="destructive">
          <AlertTitle>{t('alertaNoSePudoEliminar')}</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </ConfirmDialog>
  )
}

// ------------------------------------------------------------- productos

function ListadoProductos({ puedeEditar }: { puedeEditar: boolean }) {
  const { t } = useTranslation('productos')
  const { t: tComun } = useTranslation('comun')
  const [page, setPage] = useState(1)
  const [texto, setTexto] = useState('')
  const [q, setQ] = useState('')
  const [categoriaId, setCategoriaId] = useState('todas')
  const [dialogoProducto, setDialogoProducto] = useState<
    { producto: ProductoApi } | 'crear' | null
  >(null)
  const [productoAEliminar, setProductoAEliminar] =
    useState<ProductoApi | null>(null)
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
      ...(categoriaId !== 'todas' ? { categoriaId } : {}),
    }),
    [page, q, categoriaId],
  )

  const categorias = useCategorias()
  const { data, isLoading, error, refetch } = useProductos(filtros)
  const eliminar = useEliminarProducto()

  const columnas: Column<ProductoApi>[] = [
    {
      key: 'nombre',
      header: t('columnaProducto'),
      cell: (producto) => (
        <span className="font-medium">{producto.nombre}</span>
      ),
    },
    {
      key: 'categoria',
      header: t('columnaCategoria'),
      cell: (producto) => producto.categoria.nombre,
    },
    {
      key: 'descripcion',
      header: t('columnaDescripcion'),
      cell: (producto) => (
        <span className="text-muted-foreground">
          {producto.descripcion ?? '—'}
        </span>
      ),
    },
    ...(puedeEditar
      ? [
          {
            key: 'acciones',
            header: '',
            className: 'text-right',
            cell: (producto: ProductoApi) => (
              <AccionesFila
                principal={
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDialogoProducto({ producto })}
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
                      setProductoAEliminar(producto)
                    },
                  },
                ]}
              />
            ),
          } satisfies Column<ProductoApi>,
        ]
      : []),
  ]

  return (
    <div className="space-y-4">
      <BarraListado
        busqueda={{
          id: 'producto-busqueda',
          value: texto,
          onChange: setTexto,
          placeholder: t('placeholderNombreProducto'),
        }}
        filtrosActivos={Number(categoriaId !== 'todas')}
        filtros={
          <div className="space-y-2">
            <Label htmlFor="producto-filtro-categoria">{t('columnaCategoria')}</Label>
            <Select
              value={categoriaId}
              onValueChange={(valor) => {
                setCategoriaId(valor)
                setPage(1)
              }}
            >
              <SelectTrigger id="producto-filtro-categoria">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">{t('filtroTodas')}</SelectItem>
                {(categorias.data ?? []).map((categoria) => (
                  <SelectItem key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
        accionPrimaria={
          puedeEditar ? (
            <Button onClick={() => setDialogoProducto('crear')}>
              <PlusIcon className="size-4" />
              {t('accionNuevoProducto')}
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columnas}
        data={data?.data ?? []}
        isLoading={isLoading}
        error={error ? mensajeDeError(error, 'catalogo', t, tComun) : null}
        onRetry={() => void refetch()}
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.total}
        onPageChange={setPage}
        getRowId={(producto) => producto.id}
        emptyTitle={t('vacioSinProductos')}
        emptyDescription={t('vacioSinProductosFiltros')}
      />

      {dialogoProducto !== null && (
        <ProductoDialog
          producto={
            dialogoProducto === 'crear' ? null : dialogoProducto.producto
          }
          onClose={() => setDialogoProducto(null)}
        />
      )}

      {productoAEliminar && (
        <DialogoEliminar
          titulo={t('confirmacionEliminarProducto')}
          descripcion={t('confirmacionEliminarProductoDescripcion', {
            nombre: productoAEliminar.nombre,
          })}
          error={errorEliminar}
          pendiente={eliminar.isPending}
          onCerrar={() => setProductoAEliminar(null)}
          onConfirmar={() => {
            setErrorEliminar(null)
            eliminar.mutate(productoAEliminar.id, {
              onSuccess: () => {
                toast.success(t('toastProductoEliminado'))
                setProductoAEliminar(null)
              },
              onError: (fallo) =>
                setErrorEliminar(mensajeDeError(fallo, 'eliminar', t, tComun)),
            })
          }}
        />
      )}
    </div>
  )
}

// ------------------------------------------------------------ categorías

function ListadoCategorias({ puedeEditar }: { puedeEditar: boolean }) {
  const { t } = useTranslation('productos')
  const { t: tComun } = useTranslation('comun')
  const [dialogo, setDialogo] = useState<
    { categoria: CategoriaProductoApi } | 'crear' | null
  >(null)
  const [aEliminar, setAEliminar] = useState<CategoriaProductoApi | null>(null)
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null)

  const { data, isLoading, error, refetch } = useCategorias()
  const eliminar = useEliminarCategoria()

  const columnas: Column<CategoriaProductoApi>[] = [
    {
      key: 'nombre',
      header: t('columnaCategoria'),
      cell: (categoria) => (
        <span className="font-medium">{categoria.nombre}</span>
      ),
    },
    ...(puedeEditar
      ? [
          {
            key: 'acciones',
            header: '',
            className: 'text-right',
            cell: (categoria: CategoriaProductoApi) => (
              <AccionesFila
                principal={
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDialogo({ categoria })}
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
                      setAEliminar(categoria)
                    },
                  },
                ]}
              />
            ),
          } satisfies Column<CategoriaProductoApi>,
        ]
      : []),
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {puedeEditar && (
          <Button onClick={() => setDialogo('crear')}>
            <PlusIcon className="size-4" />
            {t('accionNuevaCategoria')}
          </Button>
        )}
      </div>

      <DataTable
        columns={columnas}
        data={data ?? []}
        isLoading={isLoading}
        error={error ? mensajeDeError(error, 'catalogo', t, tComun) : null}
        onRetry={() => void refetch()}
        getRowId={(categoria) => categoria.id}
        emptyTitle={t('vacioSinCategorias')}
        emptyDescription={t('vacioSinCategoriasDescripcion')}
      />

      {dialogo !== null && (
        <CategoriaDialog
          categoria={dialogo === 'crear' ? null : dialogo.categoria}
          onClose={() => setDialogo(null)}
        />
      )}

      {aEliminar && (
        <DialogoEliminar
          titulo={t('confirmacionEliminarCategoria')}
          descripcion={t('confirmacionEliminarCategoriaDescripcion', {
            nombre: aEliminar.nombre,
          })}
          error={errorEliminar}
          pendiente={eliminar.isPending}
          onCerrar={() => setAEliminar(null)}
          onConfirmar={() => {
            setErrorEliminar(null)
            eliminar.mutate(aEliminar.id, {
              onSuccess: () => {
                toast.success(t('toastCategoriaEliminada'))
                setAEliminar(null)
              },
              onError: (fallo) =>
                setErrorEliminar(mensajeDeError(fallo, 'eliminar', t, tComun)),
            })
          }}
        />
      )}
    </div>
  )
}

// -------------------------------------------------------------- variantes

function ListadoVariantes({ puedeEditar }: { puedeEditar: boolean }) {
  const { t } = useTranslation('productos')
  const { t: tComun } = useTranslation('comun')
  const [dialogo, setDialogo] = useState<
    { variante: VarianteApi } | 'crear' | null
  >(null)
  const [aEliminar, setAEliminar] = useState<VarianteApi | null>(null)
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null)

  const { data, isLoading, error, refetch } = useVariantes()
  const eliminar = useEliminarVariante()

  const columnas: Column<VarianteApi>[] = [
    {
      key: 'nombre',
      header: t('columnaVariante'),
      cell: (variante) => (
        <span className="font-medium">{variante.nombre}</span>
      ),
    },
    ...(puedeEditar
      ? [
          {
            key: 'acciones',
            header: '',
            className: 'text-right',
            cell: (variante: VarianteApi) =>
              esVarianteBase(variante.nombre) ? (
                <span className="text-xs text-muted-foreground">
                  {t('varianteBase')}
                </span>
              ) : (
                <AccionesFila
                  principal={
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDialogo({ variante })}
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
                        setAEliminar(variante)
                      },
                    },
                  ]}
                />
              ),
          } satisfies Column<VarianteApi>,
        ]
      : []),
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {puedeEditar && (
          <Button onClick={() => setDialogo('crear')}>
            <PlusIcon className="size-4" />
            {t('accionNuevaVariante')}
          </Button>
        )}
      </div>

      <DataTable
        columns={columnas}
        data={data ?? []}
        isLoading={isLoading}
        error={error ? mensajeDeError(error, 'catalogo', t, tComun) : null}
        onRetry={() => void refetch()}
        getRowId={(variante) => variante.id}
        emptyTitle={t('vacioSinVariantes')}
        emptyDescription={t('vacioSinVariantesDescripcion')}
      />

      {dialogo !== null && (
        <VarianteDialog
          variante={dialogo === 'crear' ? null : dialogo.variante}
          onClose={() => setDialogo(null)}
        />
      )}

      {aEliminar && (
        <DialogoEliminar
          titulo={t('confirmacionEliminarVariante')}
          descripcion={t('confirmacionEliminarVarianteDescripcion', {
            nombre: aEliminar.nombre,
          })}
          error={errorEliminar}
          pendiente={eliminar.isPending}
          onCerrar={() => setAEliminar(null)}
          onConfirmar={() => {
            setErrorEliminar(null)
            eliminar.mutate(aEliminar.id, {
              onSuccess: () => {
                toast.success(t('toastVarianteEliminada'))
                setAEliminar(null)
              },
              onError: (fallo) =>
                setErrorEliminar(mensajeDeError(fallo, 'eliminar', t, tComun)),
            })
          }}
        />
      )}
    </div>
  )
}

export function CatalogoSeccion() {
  const { t } = useTranslation('productos')
  const { permisos } = useAuth()
  const puedeEditar = tienePermiso(permisos, 'productos.catalogo.editar')

  return (
    <Tabs defaultValue="productos" className="space-y-4">
      <TabsList>
        <TabsTrigger value="productos">{t('pestanaProductos')}</TabsTrigger>
        <TabsTrigger value="categorias">{t('pestanaCategorias')}</TabsTrigger>
        <TabsTrigger value="variantes">{t('pestanaVariantes')}</TabsTrigger>
      </TabsList>

      <TabsContent value="productos">
        <ListadoProductos puedeEditar={puedeEditar} />
      </TabsContent>
      <TabsContent value="categorias">
        <ListadoCategorias puedeEditar={puedeEditar} />
      </TabsContent>
      <TabsContent value="variantes">
        <ListadoVariantes puedeEditar={puedeEditar} />
      </TabsContent>
    </Tabs>
  )
}
