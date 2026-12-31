import { describe, expect, it } from 'vitest'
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

type Catalogo = Record<string, unknown>

function claves(catalogo: Catalogo, prefijo = ''): string[] {
  return Object.entries(catalogo)
    .flatMap(([clave, valor]) => {
      const ruta = prefijo === '' ? clave : `${prefijo}.${clave}`
      return typeof valor === 'object' && valor !== null
        ? claves(valor as Catalogo, ruta)
        : [ruta]
    })
    .sort()
}

function valores(catalogo: Catalogo): string[] {
  return Object.values(catalogo).flatMap((valor) =>
    typeof valor === 'object' && valor !== null
      ? valores(valor as Catalogo)
      : [String(valor)],
  )
}

const pares = [
  ['comun', comunEs, comunEn],
  ['menu', menuEs, menuEn],
  ['auth', authEs, authEn],
  ['layout', layoutEs, layoutEn],
  ['panel', panelEs, panelEn],
  ['ventas', ventasEs, ventasEn],
  ['exportaciones', exportacionesEs, exportacionesEn],
  ['inventario', inventarioEs, inventarioEn],
  ['productos', productosEs, productosEn],
] as const

for (const [espacio, es, en] of pares) {
  describe(`paridad del espacio ${espacio}`, () => {
    it('tiene exactamente las mismas claves', () => {
      expect(claves(en)).toEqual(claves(es))
    })

    it('no tiene valores vacíos', () => {
      for (const catalogo of [es, en]) {
        expect(
          valores(catalogo).filter((valor) => valor.trim() === ''),
        ).toEqual([])
      }
    })
  })
}
