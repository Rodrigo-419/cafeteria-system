import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { ProductsPage } from './ProductsPage'
import { CartaSeccion } from './CartaSeccion'
import { iniciarSesionDePrueba, renderConProveedores } from '@/test/render'
import { PERMISOS_ADMIN, usuarioDePrueba } from '@/test/handlers'

afterEach(async () => {
  await i18n.changeLanguage('es')
})

describe('Productos en inglés', () => {
  it('traduce textos representativos del catálogo y de la carta', async () => {
    await i18n.changeLanguage('en')
    iniciarSesionDePrueba(
      usuarioDePrueba(PERMISOS_ADMIN, { rol: 'Admin', sucursalId: null }),
    )
    const vista = renderConProveedores(<ProductsPage />)

    expect(
      screen.getByRole('heading', { name: 'Products and prices' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Categories' })).toBeInTheDocument()
    expect(
      await screen.findByRole('button', { name: 'New product' }),
    ).toBeInTheDocument()

    vista.unmount()
    renderConProveedores(<CartaSeccion />)

    expect(
      await screen.findByRole('heading', { name: 'Select a branch' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Choose a branch to view its price list.'),
    ).toBeInTheDocument()
  })
})
