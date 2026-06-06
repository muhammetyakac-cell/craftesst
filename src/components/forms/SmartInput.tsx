import * as React from "react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { CheckCircle2, AlertCircle } from "lucide-react"

export interface SmartInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string | boolean;
  success?: boolean;
  helperText?: string;
  containerClassName?: string;
}

export const SmartInput = React.forwardRef<HTMLInputElement, SmartInputProps>(
  ({ className, error, success, helperText, containerClassName, ...props }, ref) => {
    const isError = !!error;
    const isSuccess = !isError && success;

    return (
      <div className={cn("relative w-full", containerClassName)}>
        <div className="relative">
          <Input
            ref={ref}
            className={cn(
              "pr-10 transition-colors duration-200",
              isError && "border-destructive focus-visible:ring-destructive",
              isSuccess && "border-success focus-visible:ring-success",
              className
            )}
            aria-invalid={isError ? "true" : "false"}
            {...props}
          />
          {isError && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-destructive">
              <AlertCircle className="h-4 w-4" />
            </div>
          )}
          {isSuccess && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-success">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          )}
        </div>
        
        {(helperText || typeof error === 'string') && (
          <p
            className={cn(
              "mt-1.5 text-xs font-medium",
              isError ? "text-destructive" : "text-muted-foreground"
            )}
          >
            {isError ? error : helperText}
          </p>
        )}
      </div>
    )
  }
)
SmartInput.displayName = "SmartInput"

export function FormErrorSummary({ errors }: { errors?: string[] }) {
  if (!errors || errors.length === 0) return null;
  return (
    <div className="rounded-md bg-destructive/15 p-4 mb-4 border border-destructive/20" role="alert">
      <div className="flex">
        <div className="flex-shrink-0">
          <AlertCircle className="h-5 w-5 text-destructive" aria-hidden="true" />
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-destructive">
            Formda {errors.length} hata bulundu
          </h3>
          <div className="mt-2 text-sm text-destructive/90">
            <ul role="list" className="list-disc pl-5 space-y-1">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

