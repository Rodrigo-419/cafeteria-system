import i18n from './index'

/** Configuración regional de presentación según el idioma activo. */
export function localeParaFormato(): 'es-PE' | 'en-US' {
  return i18n.language.startsWith('en') ? 'en-US' : 'es-PE'
}
