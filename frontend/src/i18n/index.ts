import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import authEn from './locales/en/auth.json'
import comunEn from './locales/en/comun.json'
import exportacionesEn from './locales/en/exportaciones.json'
import inventarioEn from './locales/en/inventario.json'
import productosEn from './locales/en/productos.json'
import layoutEn from './locales/en/layout.json'
import menuEn from './locales/en/menu.json'
import panelEn from './locales/en/panel.json'
import ventasEn from './locales/en/ventas.json'
import authEs from './locales/es/auth.json'
import comunEs from './locales/es/comun.json'
import exportacionesEs from './locales/es/exportaciones.json'
import inventarioEs from './locales/es/inventario.json'
import productosEs from './locales/es/productos.json'
import layoutEs from './locales/es/layout.json'
import menuEs from './locales/es/menu.json'
import panelEs from './locales/es/panel.json'
import ventasEs from './locales/es/ventas.json'

export const IDIOMAS = ['es', 'en'] as const
export type Idioma = (typeof IDIOMAS)[number]

export const CLAVE_ALMACENAMIENTO_IDIOMA = 'idioma'

function idiomaInicial(): Idioma {
  const guardado = localStorage.getItem(CLAVE_ALMACENAMIENTO_IDIOMA)
  return guardado === 'en' ? 'en' : 'es'
}

const idioma = idiomaInicial()

if (typeof document !== 'undefined') {
  document.documentElement.lang = idioma
}

void i18n.use(initReactI18next).init({
  resources: {
    es: {
      comun: comunEs,
      menu: menuEs,
      auth: authEs,
      layout: layoutEs,
      panel: panelEs,
      ventas: ventasEs,
      exportaciones: exportacionesEs,
      inventario: inventarioEs,
      productos: productosEs,
    },
    en: {
      comun: comunEn,
      menu: menuEn,
      auth: authEn,
      layout: layoutEn,
      panel: panelEn,
      ventas: ventasEn,
      exportaciones: exportacionesEn,
      inventario: inventarioEn,
      productos: productosEn,
    },
  },
  lng: idioma,
  fallbackLng: 'es',
  defaultNS: 'comun',
  interpolation: { escapeValue: false },
  returnNull: false,
  // Recursos empaquetados: la inicialización termina antes del primer render.
  initAsync: false,
})

/** Guarda la preferencia, actualiza el idioma del documento y cambia las traducciones. */
export function cambiarIdioma(idiomaNuevo: Idioma): void {
  localStorage.setItem(CLAVE_ALMACENAMIENTO_IDIOMA, idiomaNuevo)
  if (typeof document !== 'undefined') {
    document.documentElement.lang = idiomaNuevo
  }
  void i18n.changeLanguage(idiomaNuevo)
}

export default i18n
