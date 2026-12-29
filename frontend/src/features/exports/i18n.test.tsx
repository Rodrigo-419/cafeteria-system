import { fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { PERMISOS_ADMIN, usuarioDePrueba } from '@/test/handlers'
import { iniciarSesionDePrueba, renderConProveedores } from '@/test/render'
import { ExportacionesPage } from './ExportacionesPage'

afterEach(async () => {
  await i18n.changeLanguage('es')
})

describe('Exportaciones en inglés', () => {
  it('traduce cabecera, áreas, conjuntos, rango y validación', async () => {
    await i18n.changeLanguage('en')
    iniciarSesionDePrueba(usuarioDePrueba(PERMISOS_ADMIN))
    renderConProveedores(<ExportacionesPage />)

    expect(
      await screen.findByRole('heading', { name: 'Exports', level: 1 }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Download the data you can read in Excel or CSV.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Sales and pricing', level: 2 }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sales', level: 3 })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Export Sales to Excel' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Date range')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('From'), {
      target: { value: '2026-10-10' },
    })
    fireEvent.change(screen.getByLabelText('To'), {
      target: { value: '2026-10-01' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Export Sales to Excel' }),
    )

    expect(
      await screen.findByText(
        'The end date cannot be earlier than the start date.',
      ),
    ).toBeInTheDocument()
  })
})
