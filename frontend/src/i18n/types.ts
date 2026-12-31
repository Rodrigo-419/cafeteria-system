import 'i18next'
import type auth from './locales/es/auth.json'
import type comun from './locales/es/comun.json'
import type exportaciones from './locales/es/exportaciones.json'
import type inventario from './locales/es/inventario.json'
import type productos from './locales/es/productos.json'
import type layout from './locales/es/layout.json'
import type menu from './locales/es/menu.json'
import type panel from './locales/es/panel.json'
import type ventas from './locales/es/ventas.json'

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
      panel: typeof panel
      ventas: typeof ventas
      exportaciones: typeof exportaciones
      inventario: typeof inventario
      productos: typeof productos
    }
  }
}

/** Claves estables del menú; se derivan del catálogo en español. */
export type ClaveMenu = keyof typeof menu

/** Claves de los módulos traducidos en la Fase 2. */
export type ClavePanel = keyof typeof panel
export type ClaveVentas = keyof typeof ventas

/** Claves del módulo de exportaciones. */
export type ClaveExportaciones = keyof typeof exportaciones

/** Claves del módulo de inventario. */
export type ClaveInventario = keyof typeof inventario

/** Claves del módulo de productos. */
export type ClaveProductos = keyof typeof productos
