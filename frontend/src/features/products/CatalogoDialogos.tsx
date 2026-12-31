// Diálogos de alta y edición del catálogo global (productos, categorías y
// variantes). Cada diálogo se monta solo cuando está abierto, de modo que su
// estado interno se reinicia en cada apertura.
//
// La validación aquí es una ayuda: el backend sigue siendo la autoridad y sus
// errores (400/409) se muestran tal cual con `mensajeDeError`.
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
  useActualizarCategoria,
  useActualizarProducto,
  useActualizarVariante,
  useCategorias,
  useCrearCategoria,
  useCrearProducto,
  useCrearVariante,
} from './queries'
import { mensajeDeError } from './mensajes'
import {
  LARGO_DESCRIPCION_PRODUCTO,
  LARGO_NOMBRE_CATEGORIA,
  LARGO_NOMBRE_PRODUCTO,
  LARGO_NOMBRE_VARIANTE,
  mensajeNombre,
} from './presentacion'
import type {
  CategoriaProductoApi,
  ProductoApi,
  VarianteApi,
} from '@/types/api'

function BotonesFormulario({
  pendiente,
  onCancelar,
  textoGuardar,
}: {
  pendiente: boolean
  onCancelar: () => void
  textoGuardar: string
}) {
  const { t } = useTranslation('productos')
  const { t: tComun } = useTranslation('comun')
  return (
    <DialogFooter>
      <Button variant="outline" onClick={onCancelar} disabled={pendiente}>
        {tComun('botonCancelar')}
      </Button>
      <Button type="submit" form="form-catalogo" disabled={pendiente}>
        {pendiente ? t('guardando') : textoGuardar}
      </Button>
    </DialogFooter>
  )
}

// ---------------------------------------------------------------- producto

interface ProductoDialogProps {
  producto?: ProductoApi | null
  onClose: () => void
}

export function ProductoDialog({ producto, onClose }: ProductoDialogProps) {
  const { t } = useTranslation('productos')
  const { t: tComun } = useTranslation('comun')
  const esEdicion = producto != null
  const [nombre, setNombre] = useState(producto?.nombre ?? '')
  const [categoriaId, setCategoriaId] = useState(producto?.categoriaId ?? '')
  const [descripcion, setDescripcion] = useState(producto?.descripcion ?? '')
  const [error, setError] = useState<string | null>(null)

  const categorias = useCategorias()
  const crear = useCrearProducto()
  const actualizar = useActualizarProducto()
  const pendiente = crear.isPending || actualizar.isPending

  const descripcionLimpia = descripcion.trim()
  const valido =
    mensajeNombre(nombre, LARGO_NOMBRE_PRODUCTO, t) === null &&
    categoriaId !== '' &&
    descripcionLimpia.length <= LARGO_DESCRIPCION_PRODUCTO

  function guardar() {
    if (!valido) return
    setError(null)
    const entrada = {
      nombre: nombre.trim(),
      categoriaId,
      descripcion: descripcionLimpia === '' ? null : descripcionLimpia,
    }
    const opciones = {
      onSuccess: () => {
        toast.success(t(esEdicion ? 'toastProductoActualizado' : 'toastProductoCreado'))
        onClose()
      },
      onError: (fallo: unknown) =>
        setError(mensajeDeError(fallo, esEdicion ? 'editar' : 'crear', t, tComun)),
    }
    if (esEdicion && producto) {
      actualizar.mutate({ id: producto.id, entrada }, opciones)
    } else {
      crear.mutate(entrada, opciones)
    }
  }

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t(esEdicion ? 'tituloEditarProducto' : 'tituloNuevoProducto')}
          </DialogTitle>
          <DialogDescription>
            {t('descripcionProductoCatalogo')}
          </DialogDescription>
        </DialogHeader>
        <form
          id="form-catalogo"
          className="space-y-4"
          onSubmit={(evento) => {
            evento.preventDefault()
            guardar()
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="producto-nombre">{t('nombre')}</Label>
            <Input
              id="producto-nombre"
              value={nombre}
              maxLength={LARGO_NOMBRE_PRODUCTO.max}
              onChange={(evento) => setNombre(evento.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="producto-categoria">{t('columnaCategoria')}</Label>
            <Select value={categoriaId} onValueChange={setCategoriaId}>
              <SelectTrigger id="producto-categoria">
                <SelectValue placeholder={t('placeholderSeleccionaCategoria')} />
              </SelectTrigger>
              <SelectContent>
                {(categorias.data ?? []).map((categoria) => (
                  <SelectItem key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {categorias.data?.length === 0 && (
              <p className="text-xs text-muted-foreground">
                {t('ayudaCreaCategoriaPrimero')}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="producto-descripcion">
              {t('descripcionOpcional')}
            </Label>
            <Textarea
              id="producto-descripcion"
              value={descripcion}
              maxLength={LARGO_DESCRIPCION_PRODUCTO}
              onChange={(evento) => setDescripcion(evento.target.value)}
            />
            <p className="text-right text-xs text-muted-foreground">
              {descripcion.length}/{LARGO_DESCRIPCION_PRODUCTO}
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertTitle>{t('alertaNoSePudoGuardar')}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </form>
        <BotonesFormulario
          pendiente={pendiente}
          onCancelar={onClose}
          textoGuardar={t(esEdicion ? 'guardarCambios' : 'crearProducto')}
        />
      </DialogContent>
    </Dialog>
  )
}

// --------------------------------------------------------------- categoría

interface CategoriaDialogProps {
  categoria?: CategoriaProductoApi | null
  onClose: () => void
}

export function CategoriaDialog({
  categoria,
  onClose,
}: CategoriaDialogProps) {
  const { t } = useTranslation('productos')
  const { t: tComun } = useTranslation('comun')
  const esEdicion = categoria != null
  const [nombre, setNombre] = useState(categoria?.nombre ?? '')
  const [error, setError] = useState<string | null>(null)

  const crear = useCrearCategoria()
  const actualizar = useActualizarCategoria()
  const pendiente = crear.isPending || actualizar.isPending
  const valido = mensajeNombre(nombre, LARGO_NOMBRE_CATEGORIA, t) === null

  function guardar() {
    if (!valido) return
    setError(null)
    const opciones = {
      onSuccess: () => {
        toast.success(t(esEdicion ? 'toastCategoriaActualizada' : 'toastCategoriaCreada'))
        onClose()
      },
      onError: (fallo: unknown) =>
        setError(mensajeDeError(fallo, esEdicion ? 'editar' : 'crear', t, tComun)),
    }
    if (esEdicion && categoria) {
      actualizar.mutate({ id: categoria.id, nombre: nombre.trim() }, opciones)
    } else {
      crear.mutate(nombre.trim(), opciones)
    }
  }

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t(esEdicion ? 'tituloEditarCategoria' : 'tituloNuevaCategoria')}
          </DialogTitle>
          <DialogDescription>
            {t('descripcionCategoriaCatalogo')}
          </DialogDescription>
        </DialogHeader>
        <form
          id="form-catalogo"
          className="space-y-4"
          onSubmit={(evento) => {
            evento.preventDefault()
            guardar()
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="categoria-nombre">{t('nombre')}</Label>
            <Input
              id="categoria-nombre"
              value={nombre}
              maxLength={LARGO_NOMBRE_CATEGORIA.max}
              onChange={(evento) => setNombre(evento.target.value)}
            />
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertTitle>{t('alertaNoSePudoGuardar')}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </form>
        <BotonesFormulario
          pendiente={pendiente}
          onCancelar={onClose}
          textoGuardar={t(esEdicion ? 'guardarCambios' : 'crearCategoria')}
        />
      </DialogContent>
    </Dialog>
  )
}

// ---------------------------------------------------------------- variante

interface VarianteDialogProps {
  variante?: VarianteApi | null
  onClose: () => void
}

export function VarianteDialog({ variante, onClose }: VarianteDialogProps) {
  const { t } = useTranslation('productos')
  const { t: tComun } = useTranslation('comun')
  const esEdicion = variante != null
  const [nombre, setNombre] = useState(variante?.nombre ?? '')
  const [error, setError] = useState<string | null>(null)

  const crear = useCrearVariante()
  const actualizar = useActualizarVariante()
  const pendiente = crear.isPending || actualizar.isPending
  const valido = mensajeNombre(nombre, LARGO_NOMBRE_VARIANTE, t) === null

  function guardar() {
    if (!valido) return
    setError(null)
    const opciones = {
      onSuccess: () => {
        toast.success(t(esEdicion ? 'toastVarianteActualizada' : 'toastVarianteCreada'))
        onClose()
      },
      onError: (fallo: unknown) =>
        setError(mensajeDeError(fallo, esEdicion ? 'editar' : 'crear', t, tComun)),
    }
    if (esEdicion && variante) {
      actualizar.mutate({ id: variante.id, nombre: nombre.trim() }, opciones)
    } else {
      crear.mutate(nombre.trim(), opciones)
    }
  }

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t(esEdicion ? 'tituloEditarVariante' : 'tituloNuevaVariante')}
          </DialogTitle>
          <DialogDescription>
            {t('descripcionVarianteCatalogo')}
          </DialogDescription>
        </DialogHeader>
        <form
          id="form-catalogo"
          className="space-y-4"
          onSubmit={(evento) => {
            evento.preventDefault()
            guardar()
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="variante-nombre">{t('nombre')}</Label>
            <Input
              id="variante-nombre"
              value={nombre}
              maxLength={LARGO_NOMBRE_VARIANTE.max}
              onChange={(evento) => setNombre(evento.target.value)}
            />
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertTitle>{t('alertaNoSePudoGuardar')}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </form>
        <BotonesFormulario
          pendiente={pendiente}
          onCancelar={onClose}
          textoGuardar={t(esEdicion ? 'guardarCambios' : 'crearVariante')}
        />
      </DialogContent>
    </Dialog>
  )
}
