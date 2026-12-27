import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { DashboardPage } from '@/routes/DashboardPage'
import { PERMISOS_GERENTE, usuarioDePrueba } from '@/test/handlers'
import { iniciarSesionDePrueba, renderConProveedores } from '@/test/render'

afterEach(async () => {
  await i18n.changeLanguage('es')
})

describe('DashboardPage en inglés', () => {
  it('traduce cabecera y bloques sin tocar los datos del servidor', async () => {
    await i18n.changeLanguage('en')
    iniciarSesionDePrueba(
      usuarioDePrueba(PERMISOS_GERENTE, {
        nombre: 'Manager Two',
        rol: 'Gerente',
      }),
    )
    renderConProveedores(<DashboardPage />)

    expect(await screen.findByText("Today's sales")).toBeInTheDocument()
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(await screen.findByText('Stock alerts')).toBeInTheDocument()
    expect(await screen.findByText('Staff on shift')).toBeInTheDocument()
    expect(await screen.findByText('Equipment')).toBeInTheDocument()
  })
})
