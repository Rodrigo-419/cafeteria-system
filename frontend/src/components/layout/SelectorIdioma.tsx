import { useTranslation } from 'react-i18next'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cambiarIdioma, type Idioma } from '@/i18n'

/**
 * Selector de idioma de la interfaz. Solo se muestra cuando se activa
 * explícitamente con `VITE_SELECTOR_IDIOMA=true`; en producción no aparece.
 */
export function SelectorIdioma() {
  const { t, i18n } = useTranslation('layout')

  if (import.meta.env.VITE_SELECTOR_IDIOMA !== 'true') return null

  return (
    <Select
      value={i18n.resolvedLanguage === 'en' ? 'en' : 'es'}
      onValueChange={(valor) => cambiarIdioma(valor as Idioma)}
    >
      <SelectTrigger
        size="sm"
        className="w-auto"
        title={t('selectorEtiqueta')}
        aria-label={t('selectorNombreAccesible')}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {/* Endónimos: cada idioma se muestra siempre en su propio idioma. */}
        <SelectItem value="es">Español</SelectItem>
        <SelectItem value="en">English</SelectItem>
      </SelectContent>
    </Select>
  )
}
