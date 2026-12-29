// Catálogo de conjuntos exportables.
//
// AUTORIDAD: `backend/src/modules/exports/application/catalogo.ts` (y su apoyo
// en `backend/src/modules/exports/domain/limites.ts`). Este módulo replica solo
// lo que la interfaz necesita para pintar nombres, agrupar por área, decidir si
// un conjunto exige rango y comprobar el permiso de lectura.
//
// Si en el backend cambia un conjunto, su etiqueta, su permiso de lectura o si
// pasa a exigir rango, hay que sincronizar este archivo. La interfaz nunca
// inventa conjuntos ni escribe topes de filas: esos valores son del servidor.
//
// Las etiquetas y descripciones son claves del espacio `exportaciones`: se
// traducen al leerlas (getters) o mediante `etiquetaConjuntoExport`, nunca al
// cargar el módulo, porque el idioma puede cambiar en ejecución.
import type { TFunction } from 'i18next'
import i18n from '@/i18n'
import type { ClaveExportaciones } from '@/i18n/types'
import type { CodigoPermiso } from '@/lib/permissions/permissions'

export type ClaveConjuntoExport =
  | 'ventas'
  | 'carta'
  | 'stock'
  | 'movimientos'
  | 'empleados'
  | 'turnos'
  | 'asignaciones'
  | 'asistencia'
  | 'faltas'
  | 'equipos'
  | 'usuarios'
  | 'sucursales'
  | 'reporte'
  | 'auditoria'

export type AreaExport =
  | 'ventas'
  | 'inventario'
  | 'personal'
  | 'asistencia'
  | 'sistema'

export interface DefinicionConjuntoExport {
  clave: ClaveConjuntoExport
  claveEtiqueta: ClaveExportaciones
  claveDescripcion: ClaveExportaciones
  /** Etiqueta en el idioma activo; se resuelve al leerla. */
  readonly etiqueta: string
  /** Descripción en el idioma activo; se resuelve al leerla. */
  readonly descripcion: string
  /** Permiso de lectura que exige el conjunto (además de `usuarios.crear_editar`). */
  permisoLectura: CodigoPermiso
  /** `true` si el backend exige `filtros.desde` y `filtros.hasta`. */
  exigeRango: boolean
  area: AreaExport
}

export interface AreaExportacion {
  clave: AreaExport
  claveEtiqueta: ClaveExportaciones
  /** Etiqueta en el idioma activo; se resuelve al leerla. */
  readonly etiqueta: string
}

function tExportaciones(
  clave: ClaveExportaciones,
  t?: TFunction<'exportaciones'>,
): string {
  return t ? t(clave) : i18n.t(clave, { ns: 'exportaciones' })
}

/** Etiqueta traducida de un conjunto en el momento de la llamada. */
export function etiquetaConjuntoExport(
  clave: string | null | undefined,
  t?: TFunction<'exportaciones'>,
): string | null {
  const definicion = definicionDeConjunto(clave)
  return definicion ? tExportaciones(definicion.claveEtiqueta, t) : null
}

/** Orden de las áreas en la pantalla de exportaciones. */
export const AREAS_EXPORTACION: readonly AreaExportacion[] = [
  {
    clave: 'ventas',
    claveEtiqueta: 'areaVentas',
    get etiqueta() {
      return tExportaciones('areaVentas')
    },
  },
  {
    clave: 'inventario',
    claveEtiqueta: 'areaInventario',
    get etiqueta() {
      return tExportaciones('areaInventario')
    },
  },
  {
    clave: 'personal',
    claveEtiqueta: 'areaPersonal',
    get etiqueta() {
      return tExportaciones('areaPersonal')
    },
  },
  {
    clave: 'asistencia',
    claveEtiqueta: 'areaAsistencia',
    get etiqueta() {
      return tExportaciones('areaAsistencia')
    },
  },
  {
    clave: 'sistema',
    claveEtiqueta: 'areaSistema',
    get etiqueta() {
      return tExportaciones('areaSistema')
    },
  },
]

/**
 * Los 14 conjuntos, en el mismo orden que `CONJUNTOS` del backend.
 *
 * `exigeRango` replica `exigeRango()` de `domain/limites.ts`: solo ventas,
 * movimientos, asistencia, faltas y reporte. Los demás no admiten filtros.
 */
export const CONJUNTOS_EXPORTACION: readonly DefinicionConjuntoExport[] = [
  {
    clave: 'ventas',
    claveEtiqueta: 'conjuntoVentas',
    claveDescripcion: 'conjuntoVentasDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoVentas')
    },
    get descripcion() {
      return tExportaciones('conjuntoVentasDescripcion')
    },
    permisoLectura: 'ventas.ver',
    exigeRango: true,
    area: 'ventas',
  },
  {
    clave: 'carta',
    claveEtiqueta: 'conjuntoCarta',
    claveDescripcion: 'conjuntoCartaDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoCarta')
    },
    get descripcion() {
      return tExportaciones('conjuntoCartaDescripcion')
    },
    permisoLectura: 'productos.ver',
    exigeRango: false,
    area: 'ventas',
  },
  {
    clave: 'stock',
    claveEtiqueta: 'conjuntoStock',
    claveDescripcion: 'conjuntoStockDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoStock')
    },
    get descripcion() {
      return tExportaciones('conjuntoStockDescripcion')
    },
    permisoLectura: 'insumos.ver',
    exigeRango: false,
    area: 'inventario',
  },
  {
    clave: 'movimientos',
    claveEtiqueta: 'conjuntoMovimientos',
    claveDescripcion: 'conjuntoMovimientosDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoMovimientos')
    },
    get descripcion() {
      return tExportaciones('conjuntoMovimientosDescripcion')
    },
    permisoLectura: 'inventario.registrar',
    exigeRango: true,
    area: 'inventario',
  },
  {
    clave: 'empleados',
    claveEtiqueta: 'conjuntoEmpleados',
    claveDescripcion: 'conjuntoEmpleadosDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoEmpleados')
    },
    get descripcion() {
      return tExportaciones('conjuntoEmpleadosDescripcion')
    },
    permisoLectura: 'empleados.crear_editar',
    exigeRango: false,
    area: 'personal',
  },
  {
    clave: 'turnos',
    claveEtiqueta: 'conjuntoTurnos',
    claveDescripcion: 'conjuntoTurnosDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoTurnos')
    },
    get descripcion() {
      return tExportaciones('conjuntoTurnosDescripcion')
    },
    permisoLectura: 'turnos.editar',
    exigeRango: false,
    area: 'personal',
  },
  {
    clave: 'asignaciones',
    claveEtiqueta: 'conjuntoAsignaciones',
    claveDescripcion: 'conjuntoAsignacionesDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoAsignaciones')
    },
    get descripcion() {
      return tExportaciones('conjuntoAsignacionesDescripcion')
    },
    permisoLectura: 'turnos.editar',
    exigeRango: false,
    area: 'personal',
  },
  {
    clave: 'asistencia',
    claveEtiqueta: 'conjuntoAsistencia',
    claveDescripcion: 'conjuntoAsistenciaDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoAsistencia')
    },
    get descripcion() {
      return tExportaciones('conjuntoAsistenciaDescripcion')
    },
    permisoLectura: 'asistencia.ver',
    exigeRango: true,
    area: 'asistencia',
  },
  {
    clave: 'faltas',
    claveEtiqueta: 'conjuntoFaltas',
    claveDescripcion: 'conjuntoFaltasDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoFaltas')
    },
    get descripcion() {
      return tExportaciones('conjuntoFaltasDescripcion')
    },
    permisoLectura: 'asistencia.ver',
    exigeRango: true,
    area: 'asistencia',
  },
  {
    clave: 'equipos',
    claveEtiqueta: 'conjuntoEquipos',
    claveDescripcion: 'conjuntoEquiposDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoEquipos')
    },
    get descripcion() {
      return tExportaciones('conjuntoEquiposDescripcion')
    },
    permisoLectura: 'equipo.ver',
    exigeRango: false,
    area: 'sistema',
  },
  {
    clave: 'usuarios',
    claveEtiqueta: 'conjuntoUsuarios',
    claveDescripcion: 'conjuntoUsuariosDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoUsuarios')
    },
    get descripcion() {
      return tExportaciones('conjuntoUsuariosDescripcion')
    },
    permisoLectura: 'usuarios.crear_editar',
    exigeRango: false,
    area: 'sistema',
  },
  {
    clave: 'sucursales',
    claveEtiqueta: 'conjuntoSucursales',
    claveDescripcion: 'conjuntoSucursalesDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoSucursales')
    },
    get descripcion() {
      return tExportaciones('conjuntoSucursalesDescripcion')
    },
    permisoLectura: 'sucursales.ver',
    exigeRango: false,
    area: 'sistema',
  },
  {
    clave: 'reporte',
    claveEtiqueta: 'conjuntoReporte',
    claveDescripcion: 'conjuntoReporteDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoReporte')
    },
    get descripcion() {
      return tExportaciones('conjuntoReporteDescripcion')
    },
    permisoLectura: 'reportes.comparativos.ver',
    exigeRango: true,
    area: 'sistema',
  },
  {
    clave: 'auditoria',
    claveEtiqueta: 'conjuntoAuditoria',
    claveDescripcion: 'conjuntoAuditoriaDescripcion',
    get etiqueta() {
      return tExportaciones('conjuntoAuditoria')
    },
    get descripcion() {
      return tExportaciones('conjuntoAuditoriaDescripcion')
    },
    permisoLectura: 'usuarios.crear_editar',
    exigeRango: false,
    area: 'sistema',
  },
]

/** `true` si el usuario puede exportar ese conjunto (acción + lectura). */
export function puedeExportarConjunto(
  permisos: readonly string[],
  definicion: DefinicionConjuntoExport,
): boolean {
  return (
    permisos.includes('usuarios.crear_editar') &&
    permisos.includes(definicion.permisoLectura)
  )
}

/** Conjuntos visibles para el usuario, en el orden del catálogo. */
export function conjuntosVisibles(
  permisos: readonly string[],
): DefinicionConjuntoExport[] {
  return CONJUNTOS_EXPORTACION.filter((definicion) =>
    puedeExportarConjunto(permisos, definicion),
  )
}

/** Conjuntos visibles agrupados por área (solo áreas con contenido). */
export function conjuntosPorArea(
  permisos: readonly string[],
): Array<{ area: AreaExportacion; conjuntos: DefinicionConjuntoExport[] }> {
  const visibles = conjuntosVisibles(permisos)
  return AREAS_EXPORTACION.map((area) => ({
    area,
    conjuntos: visibles.filter((definicion) => definicion.area === area.clave),
  })).filter((grupo) => grupo.conjuntos.length > 0)
}

/** Definición por clave; `null` si la clave no pertenece al catálogo. */
export function definicionDeConjunto(
  clave: string | null | undefined,
): DefinicionConjuntoExport | null {
  if (!clave) return null
  return (
    CONJUNTOS_EXPORTACION.find((definicion) => definicion.clave === clave) ??
    null
  )
}
