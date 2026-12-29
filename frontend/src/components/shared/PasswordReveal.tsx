// Campo de solo lectura para mostrar una contraseña temporal con botón de
// copiar. No persiste nada: el valor vive en el estado del padre y se descarta
// al desmontar el diálogo que lo muestra.
import { useTranslation } from 'react-i18next'
import { CopyIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface PasswordRevealProps {
  id: string
  valor: string
  /** Etiqueta accesible del botón de copiar. */
  etiquetaCopiar?: string
}

export function PasswordReveal({
  id,
  valor,
  etiquetaCopiar,
}: PasswordRevealProps) {
  const { t } = useTranslation('comun')

  function copiar() {
    if (!navigator.clipboard?.writeText) {
      toast.error(t('errorCopiarNavegador'))
      return
    }
    void navigator.clipboard.writeText(valor).then(
      () => toast.success(t('contrasenaCopiada')),
      () => toast.error(t('errorCopiarContrasena')),
    )
  }

  return (
    <div className="flex gap-2">
      <Input id={id} readOnly value={valor} className="font-mono" />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={copiar}
        aria-label={etiquetaCopiar ?? t('copiarContrasena')}
      >
        <CopyIcon className="size-4" />
      </Button>
    </div>
  )
}