import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

export interface Column<T> {
  key: string
  header: string
  cell: (item: T, index: number) => ReactNode
  className?: string
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  isLoading?: boolean
  error?: string | null
  emptyTitle?: string
  emptyDescription?: string
  onRetry?: () => void
  page?: number
  pageSize?: number
  total?: number
  onPageChange?: (page: number) => void
  /** Identidad estable de cada fila; si falta se usa el indice. */
  getRowId?: (item: T, index: number) => string
  /** Si se pasa, cada fila de datos se puede pulsar para abrir su detalle. */
  onFilaClick?: (item: T) => void
  className?: string
}

export function DataTable<T>({
  columns,
  data,
  isLoading,
  error,
  emptyTitle,
  emptyDescription,
  onRetry,
  page = 1,
  pageSize = 10,
  total,
  onPageChange,
  getRowId,
  onFilaClick,
  className,
}: DataTableProps<T>) {
  const { t } = useTranslation('comun')
  const totalPages =
    total !== undefined ? Math.max(1, Math.ceil(total / pageSize)) : undefined
  const canPrev = page > 1
  const canNext =
    totalPages !== undefined ? page < totalPages : data.length >= pageSize

  if (error) {
    return (
      <ErrorState
        title={t('errorAlCargar')}
        description={error}
        onRetry={onRetry}
      />
    )
  }

  if (isLoading) {
    return (
      <Card className={cn('p-4', className)}>
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      </Card>
    )
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle ?? t('sinDatos')}
        description={emptyDescription}
      />
    )
  }

  return (
    <div className={cn('space-y-3', className)}>
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.key} className={c.className}>
                  {c.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item, idx) => (
              <TableRow
                key={getRowId ? getRowId(item, idx) : idx}
                onClick={onFilaClick ? () => onFilaClick(item) : undefined}
                className={
                  onFilaClick
                    ? 'cursor-pointer hover:bg-muted/50'
                    : undefined
                }
              >
                {columns.map((c) => (
                  <TableCell key={c.key} className={c.className}>
                    {c.cell(item, idx)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {(onPageChange || totalPages !== undefined) && (
        <div className="flex items-center justify-end gap-2">
          <div className="text-sm text-muted-foreground">
            {total !== undefined
              ? t('paginaDe', { pagina: page, total: totalPages })
              : t('pagina', { pagina: page })}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange?.(page - 1)}
            disabled={!canPrev}
          >
            <ChevronLeftIcon className="mr-1 size-4" /> {t('anterior')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange?.(page + 1)}
            disabled={!canNext}
          >
            {t('siguiente')} <ChevronRightIcon className="ml-1 size-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
