import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { AccionesFila } from './AccionesFila'
import { BarraListado } from './BarraListado'
import { BotonImprimir, CabeceraImpresion } from './Impresion'
import { PasswordReveal } from './PasswordReveal'

afterEach(async () => {
  await i18n.changeLanguage('es')
})

describe('Componentes compartidos en inglés', () => {
  it('traduce barra de listado, acciones de fila, impresión y copia de contraseña', async () => {
    await i18n.changeLanguage('en')

    render(
      <>
        <BarraListado
          busqueda={{ value: '', onChange: () => {} }}
          filtros={<span>Status</span>}
          filtrosActivos={2}
        />
        <AccionesFila
          acciones={[{ etiqueta: 'Delete', onSelect: () => {} }]}
        />
        <CabeceraImpresion datos={{ titulo: 'Report' }} />
        <BotonImprimir />
        <PasswordReveal id="clave" valor="secreto" />
      </>,
    )

    expect(screen.getByLabelText('Search')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Filters/ }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('2 active filters')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'More actions' })).toBeInTheDocument()
    expect(
      screen.getByText('Cafeteria — Management System'),
    ).toBeInTheDocument()
    expect(screen.getByText('Branch:')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Print' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Copy password' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Filters/ }))
    expect(
      screen.getByRole('group', { name: 'List filters' }),
    ).toBeInTheDocument()
  })
})
