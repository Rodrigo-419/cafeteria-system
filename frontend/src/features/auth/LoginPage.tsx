import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation } from 'react-router-dom'
import { CoffeeIcon, EyeIcon, EyeOffIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { SelectorIdioma } from '@/components/layout/SelectorIdioma'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  ErrorServidorDespertando,
  MENSAJE_ARRANQUE_EN_FRIO,
} from '@/lib/api/arranque-en-frio'
import { ApiError } from '@/lib/api/errors'
import { useAuth } from '@/lib/auth/useAuth'
import { rutaInicio } from '@/lib/navigation/menu'
import { esquemaLogin, type ValoresLogin } from './login.schema'

/**
 * Ruta a la que volver tras iniciar sesión, normalizando el `state.from` que
 * pueden fijar tanto `ProtectedRoute` (string) como `RequirePermission`
 * (objeto `Location`). Devuelve `null` si no se pidió ninguna.
 */
function rutaSolicitada(state: unknown): string | null {
  const from = (state as { from?: unknown } | null)?.from
  if (typeof from === 'string') return from
  if (from && typeof from === 'object' && 'pathname' in from) {
    return String((from as { pathname: unknown }).pathname)
  }
  return null
}

function mensajeDeError(error: unknown, t: TFunction<'auth'>): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return t('errorCredenciales')
      case 403:
        return t('cuentaBloqueada')
      case 429: {
        // El servidor ya responde indicando cuántos segundos hay que esperar;
        // se prefiere ese texto y solo se usa el genérico si no viene ninguno.
        const delServidor = error.mensajes.join(' ').trim()
        return delServidor.length > 0 ? delServidor : t('demasiadosIntentos')
      }
      default:
        return error.mensajes.join(' ')
    }
  }
  if (error instanceof ErrorServidorDespertando) {
    return MENSAJE_ARRANQUE_EN_FRIO
  }
  return t('sinConexion')
}

export function LoginPage() {
  const { t } = useTranslation('auth')
  const {
    autenticado,
    usuario,
    permisos,
    iniciarSesion,
    despertando,
    motivoSalida,
    limpiarMotivoSalida,
  } = useAuth()
  const location = useLocation()
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null)
  const [mostrarContrasena, setMostrarContrasena] = useState(false)

  const form = useForm<ValoresLogin>({
    resolver: zodResolver(esquemaLogin),
    defaultValues: { nombreUsuario: '', password: '' },
  })

  const enviando = form.formState.isSubmitting
  const destino = rutaInicio(permisos, rutaSolicitada(location.state), usuario?.sucursalId)

  if (autenticado) {
    return <Navigate to={destino} replace />
  }

  const onSubmit = form.handleSubmit(async (valores) => {
    setErrorEnvio(null)
    limpiarMotivoSalida()
    try {
      await iniciarSesion(valores.nombreUsuario, valores.password)
    } catch (error) {
      setErrorEnvio(mensajeDeError(error, t))
    }
  })

  return (
    <div className="flex min-h-svh items-center justify-center bg-neutral-900 p-4">
      <Card className="relative w-full max-w-sm overflow-hidden pt-0">
        <div
          aria-hidden
          className="h-1.5 w-full bg-linear-to-r from-primary via-primary-400 to-secondary"
        />
        <CardHeader className="gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CoffeeIcon className="size-5" />
            </span>
            <div className="space-y-1">
              <Badge variant="secondary">{t('etiqueta')}</Badge>
              <CardTitle className="text-xl">{t('titulo')}</CardTitle>
            </div>
            <SelectorIdioma />
          </div>
          <CardDescription>{t('descripcion')}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {motivoSalida === 'expirada' && (
            <Alert variant="destructive">
              <AlertTitle>{t('sesionExpiradaTitulo')}</AlertTitle>
              <AlertDescription>
                {t('sesionExpiradaDescripcion')}
              </AlertDescription>
            </Alert>
          )}

          {despertando && (
            <Alert>
              <AlertTitle>{t('unMomento')}</AlertTitle>
              <AlertDescription>{MENSAJE_ARRANQUE_EN_FRIO}</AlertDescription>
            </Alert>
          )}

          {errorEnvio !== null && (
            <Alert variant="destructive">
              <AlertTitle>{t('falloInicio')}</AlertTitle>
              <AlertDescription>{errorEnvio}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={onSubmit} className="grid gap-4" noValidate>
              <FormField
                control={form.control}
                name="nombreUsuario"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('usuario')}</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        autoComplete="username"
                        placeholder="admin"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contrasena')}</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          type={mostrarContrasena ? 'text' : 'password'}
                          autoComplete="current-password"
                          className="pr-10"
                          {...field}
                        />
                      </FormControl>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="absolute top-0.5 right-0.5"
                        aria-label={
                          mostrarContrasena
                            ? t('ocultarContrasena')
                            : t('mostrarContrasena')
                        }
                        onClick={() => setMostrarContrasena((valor) => !valor)}
                      >
                        {mostrarContrasena ? <EyeOffIcon /> : <EyeIcon />}
                      </Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={enviando}>
                {enviando ? t('ingresando') : t('ingresar')}
              </Button>
            </form>
          </Form>

          <p className="text-center text-xs text-muted-foreground">
            {t('accesoRestringido')}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
