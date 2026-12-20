# Cafeteria System

Sistema de gestión para una cadena de cafeterías con varias sucursales: ventas, catálogo, inventario, personal y reportes en una sola aplicación.

[![CI](https://img.shields.io/github/actions/workflow/status/Rodrigo-419/cafeteria-system/ci.yml?branch=main&label=CI&logo=github)](https://github.com/Rodrigo-419/cafeteria-system/actions/workflows/ci.yml)
![NestJS 12.0.1](https://img.shields.io/badge/NestJS-12.0.1-e0234e?logo=nestjs&logoColor=white)
![React 19.3.0](https://img.shields.io/badge/React-19.3.0-61dafb?logo=react&logoColor=black)
![Prisma 7.10.1](https://img.shields.io/badge/Prisma-7.10.1-2d3748?logo=prisma&logoColor=white)
![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17-4169e1?logo=postgresql&logoColor=white)
![TypeScript 6.0.2](https://img.shields.io/badge/TypeScript-6.0.2-3178c6?logo=typescript&logoColor=white)

## Demo en línea

- **Aplicación:** https://cafeteria-demo-01.netlify.app
- **API:** https://cafeteria-backend-ldmt.onrender.com/api/health

El primer acceso puede tardar hasta un minuto: los planes gratuitos de Render y Neon suspenden los servicios por inactividad.

| Usuario | Rol | Sucursal | Contraseña |
| ------- | --- | -------- | ---------- |
| `gerente.centro` | Gerente | Sucursal Centro | `Rtl8QZEAzYhLrSe2Bv4f` |
| `empleado.centro` | Empleado | Sucursal Centro | `Rtl8QZEAzYhLrSe2Bv4f` |

## Qué hace

| Módulo | Funcionalidad |
| ------ | ------------- |
| Ventas | Registro de ventas con precios congelados y anulación el mismo día con motivo. |
| Inventario | Insumos, stock por sucursal, entradas, recuentos, movimientos y alertas automáticas. |
| Productos | Catálogo de categorías, variantes y productos, con carta y precios por sucursal. |
| Personal | Empleados vinculados a usuarios, cargo, cese y PIN de marcación. |
| Turnos y asistencia | Turnos fijos y variables, asignaciones, marcación con PIN, correcciones y justificación de faltas. |
| Mi horario | Horario semanal del empleado autenticado, sin permiso adicional de la matriz. |
| Reportes | Comparativo entre sucursales de ventas, inventario y asistencia. |
| Exportaciones | 14 conjuntos en Excel o CSV y libro completo con hoja de metadatos. |
| Auditoría | Rastro inmutable de operaciones que cambian estado, con listado e historial por usuario. |
| Usuarios y permisos | Usuarios por rol y sucursal, permisos individuales concedidos o revocados con historial. |

## Capturas

Generadas con datos de demostración, tema claro y etiquetas en español.

| | |
| --- | --- |
| ![Login administrativo](docs/capturas/01-login.png) | ![Panel del administrador](docs/capturas/02-dashboard-admin.png) |
| ![Registro de ventas](docs/capturas/03-ventas.png) | ![Inventario de insumos](docs/capturas/04-inventario.png) |
| ![Catálogo de productos](docs/capturas/07-productos.png) | ![Usuarios y permisos](docs/capturas/11-permisos-usuario.png) |
| ![Bitácora de auditoría](docs/capturas/12-auditoria.png) | ![Reporte comparativo](docs/capturas/14-reporte-comparativo.png) |
| ![Terminal de marcación](docs/capturas/19-terminal-marcacion.png) | ![Vista móvil del panel](docs/capturas/20-movil-panel.png) |

Conjunto completo: [docs/capturas/](docs/capturas/).

## Stack tecnológico

| Capa | Tecnologías |
| ---- | ----------- |
| Backend | NestJS 12.0.1, Prisma 7.10.1, TypeScript 6.0.2, JWT, class-validator, oxlint. |
| Frontend | React 19.3.0, Vite 8.3.0, TypeScript 6.0.2, TanStack Query 5.104.1, Tailwind CSS 4.3.3, Vitest 5.0.3. |
| Base de datos | PostgreSQL 17. |
| Pruebas | Jest 30.0.0, Supertest 7.0.0, Vitest 5.0.3, Playwright 1.64.1, MSW 3.0.3. |
| Infraestructura | Render, Netlify, Neon, Docker Compose, GitHub Actions. |

## Arquitectura

Backend modular por capas: `presentation`, `application`, `domain` e `infrastructure`. El frontend está organizado por funcionalidades en `frontend/src/features/`. El control de acceso usa una matriz de 24 permisos, con permisos efectivos recalculados en cada petición, alcance por sucursal en los casos de uso y eventos de auditoría escritos en la misma transacción de la operación.

Detalles en [arquitectura](docs/architecture/), [seguridad y permisos](docs/seguridad-y-permisos.md) y [modelo de datos](docs/modelo-de-datos.md).

```mermaid
flowchart LR
    U[Usuario] --> N[Netlify - frontend]
    N --> R[Render - API /api]
    R --> D[(Neon - PostgreSQL)]
```

## Seguridad y calidad

- **Autenticación:** JWT firmado con `JWT_SECRET`, vigencia por defecto de 8 h y token validado contra la base en cada petición.
- **Contraseñas:** mínimo 12 caracteres, máximo 72 bytes y hash bcrypt de 12 rondas.
- **Límite de intentos:** 5 fallos por usuario e IP o 20 por IP en una ventana de 1 minuto; el resto de la API tiene un límite global de 300 peticiones por minuto.
- **Permisos:** guards por permiso, matriz de 24 códigos, concesiones y revocaciones individuales, y respuesta `404` para recursos fuera de alcance.
- **Auditoría:** eventos de solo inserción para operaciones que cambian estado; no registra inicios de sesión.
- **CI:** [ci.yml](.github/workflows/ci.yml) ejecuta build, lint y pruebas de backend y frontend en cada push o PR a `main`.

Cifras de [estrategia de pruebas](docs/estrategia-de-pruebas.md): backend, 74 suites unitarias con 977 casos y 21 suites e2e con 529 casos; frontend, 67 archivos con 548 pruebas, más 14 specs de Playwright con 37 pruebas.

## Puesta en marcha local

Requisitos: **Node.js 24** (fijado en `.node-version` y en `engines` de `backend/package.json`) y **Docker** para PostgreSQL 17 mediante `docker-compose.yml`.

1. Levantar la base de datos desde la raíz del repositorio:

   ```bash
   docker compose up -d
   ```

2. Preparar las variables del backend desde la plantilla pública y completar los valores necesarios:

   ```bash
   cd backend
   cp .env.example .env
   npm install
   ```

3. Aplicar migraciones y sembrar los datos base (3 roles, 24 permisos, 3 sucursales, variantes y administrador):

   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

4. Sembrar datos de demostración en desarrollo, después del seed base:

   ```bash
   npm run db:seed:demo
   ```

5. Arrancar el backend en `http://localhost:3000/api` (Swagger en `/api/docs`):

   ```bash
   npm run start:dev
   ```

6. Arrancar el frontend en otra terminal, en `http://localhost:5173`:

   ```bash
   cd frontend
   cp .env.example .env
   npm ci
   npm run dev
   ```

Los seeds muestran el destino y exigen confirmación explícita si la base no es local (`npm run db:seed -- --confirm` o `SEED_CONFIRMAR_REMOTO=1`); `db:seed:demo` se niega a correr con `NODE_ENV=production`.

## Pruebas

| Suite | Comando |
| ----- | ------- |
| Unitarias de backend | `cd backend && npm test` |
| E2E de backend | `cd backend && npm run test:e2e` |
| Unitarias y componentes de frontend | `cd frontend && npm test` |
| Navegador con Playwright | `cd frontend && npm run test:e2e` |

Las e2e de backend usan una base aparte cuyo nombre debe terminar en `_test`; las de Playwright necesitan backend y frontend arrancados. Detalle en [estrategia de pruebas](docs/estrategia-de-pruebas.md).

## Despliegue

La base de datos vive en Neon (PostgreSQL serverless), el backend se despliega en Render desde `render.yaml` con health check en `/api/health`, y el frontend se publica en Netlify desde `netlify.toml` con redirección SPA y cabeceras de seguridad. Los servicios gratuitos se suspenden por inactividad y el frontend avisa del arranque en frío. Los secretos se definen fuera del repositorio. Paso a paso en [despliegue](docs/despliegue.md).

## Documentación

- [Índice de documentación](docs/README.md): mapa general del material técnico.
- [Guía de inicio](docs/guia-de-inicio.md): requisitos, entorno local, migraciones, seeds y arranque.
- [Despliegue](docs/despliegue.md): Neon, Render, Netlify y protección de los seeds.
- [Visión general de la arquitectura](docs/architecture/vision-general.md): capas, módulos y ciclo de una petición.
- [Decisiones de diseño](docs/architecture/decisiones-de-diseno.md): reglas de negocio, supuestos y limitaciones.
- [Seguridad y permisos](docs/seguridad-y-permisos.md): autenticación, roles, matriz de permisos y alcance.
- [Modelo de datos](docs/modelo-de-datos.md): entidades, enums e integridad de la base.
- [Modelo de datos en DBML](docs/database/modelo.dbml): fuente de diseño del esquema.
- [Referencia de la API](docs/referencia-api.md): rutas, permisos y respuestas.
- [Frontend](docs/frontend.md): estructura, diseño y funcionalidades de la interfaz.
- [Estrategia de pruebas](docs/estrategia-de-pruebas.md): suites, cifras y ejecución.
- [Hoja de ruta — Fase 2](docs/hoja-de-ruta-fase-2.md): mejoras previstas por prioridad.

## Hoja de ruta

- Invalidar tokens al cambiar la contraseña o añadir refresh tokens con revocación.
- Llevar el límite de intentos de login a un almacén compartido entre instancias.
- Registrar una bitácora de seguridad de accesos, no solo de operaciones de negocio.
- Añadir multiidioma a la interfaz, empezando por español e inglés.

Detalle en [hoja de ruta — Fase 2](docs/hoja-de-ruta-fase-2.md).

## Autor

[Rodrigo-419](https://github.com/Rodrigo-419)
