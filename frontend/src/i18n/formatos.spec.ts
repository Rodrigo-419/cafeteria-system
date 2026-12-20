import { describe, expect, it } from 'vitest'
import {
  formatearFecha,
  formatearFechaHora,
  formatearHora,
} from '@/lib/format/dates'
import { formatearMoneda } from '@/lib/format/money'
import i18n from './index'

describe('formatos según el idioma activo', () => {
  it('en-US usa inglés sin cambiar la zona de Lima', async () => {
    await i18n.changeLanguage('en')
    const iso = '2026-10-10T18:30:00.000Z'

    expect(formatearFecha(iso)).toBe('Oct 10, 2026')
    expect(formatearHora(iso)).toBe('1:30 PM')
    expect(formatearFechaHora(iso)).toContain('Oct 10, 2026')
  })

  it('en-US mantiene los soles con el mismo formato', async () => {
    await i18n.changeLanguage('en')

    expect(formatearMoneda(1000).replace(/\u00a0/g, ' ')).toBe('S/ 10.00')
    expect(formatearMoneda(1250).replace(/\u00a0/g, ' ')).toBe('S/ 12.50')
  })

  it('es-PE conserva el formato anterior', async () => {
    await i18n.changeLanguage('es')

    expect(formatearMoneda(1000).replace(/\u00a0/g, ' ')).toBe('S/ 10.00')
  })
})
