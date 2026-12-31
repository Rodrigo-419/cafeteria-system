import { GlobeIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select'
import { cambiarIdioma, type Idioma } from '@/i18n'

/**
 * Selector de idioma de la interfaz. Solo se muestra cuando se activa
 * explícitamente con `VITE_SELECTOR_IDIOMA=true`; en producción no aparece.
 */
export function SelectorIdioma() {
  const { t, i18n } = useTranslation('layout')

  if (import.meta.env.VITE_SELECTOR_IDIOMA !== 'true') return null

  const idioma = i18n.resolvedLanguage === 'en' ? 'en' : 'es'
  const codigo = idioma.toUpperCase()
  const nombreCompleto = idioma === 'en' ? 'English' : 'Español'

  return (
    <Select value={idioma} onValueChange={(valor) => cambiarIdioma(valor as Idioma)}>
      <SelectTrigger
        size="sm"
        className="w-auto min-w-0 gap-1 px-2 sm:gap-1.5 sm:px-3"
        title={t('selectorEtiqueta')}
        aria-label={t('selectorNombreAccesible')}
      >
        <GlobeIcon className="size-3.5 shrink-0" aria-hidden />
        <span className="sm:hidden">{codigo}</span>
        <span className="hidden sm:inline">{nombreCompleto}</span>
      </SelectTrigger>
      <SelectContent>
        {/* Endónimos: cada idioma se muestra siempre en su propio idioma. */}
        <SelectItem value="es">Español</SelectItem>
        <SelectItem value="en">English</SelectItem>
      </SelectContent>
    </Select>
  )
}
