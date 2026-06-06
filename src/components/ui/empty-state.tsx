import * as React from "react"
import { cn } from "@/lib/utils"
import Image from 'next/image'
import Link from 'next/link'
import { Button } from './button'

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode
  imageSrc?: string
  title: string
  description?: string
  action?: React.ReactNode
  actionLabel?: string
  actionHref?: string
  onAction?: () => void
}

export function EmptyState({
  icon,
  imageSrc,
  title,
  description,
  action,
  actionLabel,
  actionHref,
  onAction,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center animate-in fade-in-50",
        className
      )}
      {...props}
    >
      {imageSrc ? (
        <div className="relative w-48 h-48 mb-6 drop-shadow-xl">
          <Image
            src={imageSrc}
            alt={title}
            fill
            className="object-contain"
          />
        </div>
      ) : icon ? (
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary mb-6 shadow-inner">
          {icon}
        </div>
      ) : null}
      <h3 className="mt-4 text-xl font-bold text-foreground">{title}</h3>
      {description && (
        <p className="mt-2 mb-6 text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
      {actionLabel && (
        onAction ? (
          <Button 
            onClick={onAction}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 py-6 font-semibold shadow-lg shadow-primary/30 transition-transform hover:scale-105 mt-2"
          >
            {actionLabel}
          </Button>
        ) : actionHref ? (
          <Link href={actionHref}>
            <Button 
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 py-6 font-semibold shadow-lg shadow-primary/30 transition-transform hover:scale-105 mt-2"
            >
              {actionLabel}
            </Button>
          </Link>
        ) : null
      )}
    </div>
  )
}
