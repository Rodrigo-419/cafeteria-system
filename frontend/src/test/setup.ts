import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import i18n from '@/i18n'
import {
  reiniciarAsistenciaPrueba,
  reiniciarAuditoriaPrueba,
  reiniciarCatalogoPrueba,
  reiniciarEmpleadosPrueba,
  reiniciarEquiposPrueba,
  reiniciarInventarioPrueba,
  reiniciarSucursalesPrueba,
  reiniciarTurnosPrueba,
  reiniciarUsuariosPrueba,
} from './handlers'
import { server } from './server'

if (typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}

// jsdom no implementa la captura de puntero que Radix Select usa para cerrar
// el menú al hacer clic fuera; sin estos stubs el menú no llega a abrirse.
Element.prototype.hasPointerCapture ??= () => false
Element.prototype.setPointerCapture ??= () => {}
Element.prototype.releasePointerCapture ??= () => {}
Element.prototype.scrollIntoView ??= () => {}

// jsdom tampoco implementa las URLs de objeto que usa la descarga de archivos.
if (typeof URL.createObjectURL !== 'function') {
  URL.createObjectURL = () => 'blob:prueba'
}
if (typeof URL.revokeObjectURL !== 'function') {
  URL.revokeObjectURL = () => {}
}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

// Todas las suites existentes comprueban textos en español: se fija el idioma
// antes de cada prueba aunque una prueba anterior lo haya cambiado.
beforeEach(async () => {
  await i18n.changeLanguage('es')
})

afterEach(() => {
  server.resetHandlers()
  reiniciarAsistenciaPrueba()
  reiniciarCatalogoPrueba()
  reiniciarInventarioPrueba()
  reiniciarEquiposPrueba()
  reiniciarEmpleadosPrueba()
  reiniciarTurnosPrueba()
  reiniciarUsuariosPrueba()
  reiniciarAuditoriaPrueba()
  reiniciarSucursalesPrueba()
  sessionStorage.clear()
  localStorage.clear()
  window.history.pushState({}, '', '/')
})

afterAll(() => server.close())
