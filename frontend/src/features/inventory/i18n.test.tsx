import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { InventarioPage } from './InventarioPage'
import { iniciarSesionDePrueba, renderConProveedores } from '@/test/render'
import { PERMISOS_ADMIN, usuarioDePrueba } from '@/test/handlers'

afterEach(async () => {
  await i18n.changeLanguage('es')
})

describe('Inventario en inglés', () => {
  it('traduce cabecera, KPIs, filtros, tabla y acciones', async () => {
    await i18n.changeLanguage('en')
    iniciarSesionDePrueba(
      usuarioDePrueba(PERMISOS_ADMIN, { rol: 'Admin', sucursalId: null }),
    )
    renderConProveedores(<InventarioPage />)

    expect(
      screen.getByRole('heading', { name: 'Inventory' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Stock, minimum levels and entries by branch'),
    ).toBeInTheDocument()
    expect(await screen.findByText('Total recorded')).toBeInTheDocument()
    expect(
      await screen.findByRole('columnheader', { name: 'Current stock' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Add supply' }),
    ).toBeInTheDocument()
  })
})
