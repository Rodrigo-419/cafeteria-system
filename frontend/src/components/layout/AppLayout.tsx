import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/lib/auth/useAuth'
import { MenuIcon, LogOutIcon } from 'lucide-react'
import { cn } from 'cn'
import {
  filtrarMenuAgrupado,
  itemEstaActivo,
  type MenuGrupoVisible,
} from '@/lib/navigation/menu'
import { SubnavegacionGrupo } from './SubnavegacionGrupo'
import { SelectorIdioma } from './SelectorIdioma'

function NavegacionPrincipal({
  grupos,
  pathname,
  onNavegar,
}: {
  grupos: MenuGrupoVisible[]
  pathname: string
  onNavegar?: () => void
}) {
  const { t } = useTranslation('layout')
  const { t: tMenu } = useTranslation('menu')

  return (
    <nav
      aria-label={t('navegacionPrincipal')}
      className="flex-1 space-y-4 overflow-y-auto p-2"
    >
      {grupos.map((grupo, indice) => (
        <div key={grupo.titulo ?? `grupo-${indice}`} className="space-y-1">
          {grupo.titulo && (
            <p className="px-3 pt-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {grupo.clave ? tMenu(grupo.clave) : grupo.titulo}
            </p>
          )}
          {grupo.items.map((item) => {
            const activo = itemEstaActivo(item, pathname)
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={activo ? 'page' : undefined}
                onClick={onNavegar}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground',
                  activo && 'bg-primary/10 font-medium text-primary',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'size-2 shrink-0 rounded-full transition-colors',
                    activo ? 'bg-primary' : 'bg-muted-foreground/40',
                  )}
                />
                {tMenu(item.clave)}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

function MarcaPanel() {
  const { t } = useTranslation('layout')
  return (
    <div className="flex h-14 items-center border-b px-4">
      <Link to="/" className="text-sm font-semibold">
        {t('marca')}
      </Link>
    </div>
  )
}

export function AppLayout() {
  const { t } = useTranslation('layout')
  const { usuario, permisos, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const grupos = filtrarMenuAgrupado(permisos, usuario?.sucursalId)

  const handleLogout = () => {
    cerrarSesion()
    // Salida manual: no se conserva la ruta de retorno, y se reemplaza la
    // entrada del historial para que "atras" no vuelva a la pantalla privada.
    navigate('/login', { replace: true })
  }

  const Sidebar = (
    <aside className="flex h-full w-64 flex-col border-r bg-card">
      <MarcaPanel />
      <NavegacionPrincipal grupos={grupos} pathname={pathname} />
    </aside>
  )

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <div className="hidden md:flex">{Sidebar}</div>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 items-center justify-between gap-2 border-b bg-card px-2 sm:px-4">
            <div className="flex min-w-0 items-center gap-1 sm:gap-2">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 md:hidden"
                    aria-label={t('abrirMenu')}
                  >
                    <MenuIcon className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col p-0">
                  <SheetTitle className="sr-only">{t('menuNavegacion')}</SheetTitle>
                  <SheetDescription className="sr-only">
                    {t('seccionesDisponibles')}
                  </SheetDescription>
                  <MarcaPanel />
                  <NavegacionPrincipal
                    grupos={grupos}
                    pathname={pathname}
                    onNavegar={() => setOpen(false)}
                  />
                </SheetContent>
              </Sheet>
              <span className="truncate text-sm text-muted-foreground">
                {t('cafeteria')}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-1 sm:gap-2">
              <SelectorIdioma />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="min-w-0 gap-1 px-2 sm:gap-2 sm:px-3">
                    <span className="max-w-20 truncate sm:max-w-40">
                      {usuario?.nombre ?? t('usuario')}
                    </span>
                    {usuario?.rol && (
                      <Badge variant="secondary" className="shrink-0">
                        {usuario.rol}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{t('cuenta')}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOutIcon className="mr-2 size-4" />
                    {t('cerrarSesion')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 p-4">
            <SubnavegacionGrupo />
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
