import 'i18next'
import type auth from './locales/es/auth.json'
import type comun from './locales/es/comun.json'
import type layout from './locales/es/layout.json'
import type menu from './locales/es/menu.json'

/**
 * Las claves aceptadas por `t()` se derivan de los JSON en español: una clave
 * que no exista en el catálogo base falla en `tsc`.
 */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'comun'
    returnNull: false
    resources: {
      comun: typeof comun
      menu: typeof menu
      auth: typeof auth
      layout: typeof layout
    }
  }
}

/** Claves estables del menú; se derivan del catálogo en español. */
export type ClaveMenu = keyof typeof menu
