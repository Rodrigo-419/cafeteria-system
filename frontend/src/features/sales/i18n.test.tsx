import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { SalesListPage } from './SalesListPage'
import { iniciarSesionDePrueba, renderConProveedores } from '@/test/render'
import { usuarioDePrueba } from '@/test/handlers'

afterEach(async () => {
  await i18n.changeLanguage('es')
})

describe('Ventas en inglés', () => {
  it('traduce cabecera, filtros, tabla y acción principal', async () => {
    await i18n.changeLanguage('en')
    iniciarSesionDePrueba(
      usuarioDePrueba(['ventas.ver', 'ventas.registrar']),
    )
    renderConProveedores(<SalesListPage />)

    expect(
      await screen.findByText('Sales and cancellation history'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Date and time' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('columnheader', { name: 'Registered by' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Completed')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'New sale' })).toBeInTheDocument()
  })
})
