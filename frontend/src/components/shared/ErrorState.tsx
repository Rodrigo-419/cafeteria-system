import { useTranslation } from 'react-i18next'
import { cn } from 'cn'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangleIcon } from 'lucide-react'

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  title,
  description,
  onRetry,
  className,
}: ErrorStateProps) {
  const { t } = useTranslation('comun')
  return (
    <Card
      className={cn(
        'flex flex-col items-center justify-center gap-2 p-8 text-center',
        className,
      )}
    >
      <AlertTriangleIcon className="size-8 text-destructive" />
      <div className="space-y-1">
        <h3 className="text-lg font-semibold">{title ?? t('errorGenerico')}</h3>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
          {t('botonReintentar')}
        </Button>
      )}
    </Card>
  )
}
