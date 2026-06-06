'use client'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'

export default function ProfessionalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Professional segment error:', error)
  }, [error])

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center min-h-[50vh]">
      <div className="bg-red-50 p-4 rounded-full mb-4">
        <AlertTriangle className="h-8 w-8 text-red-500" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Bir şeyler ters gitti! / Something went wrong!</h2>
      <p className="text-gray-500 mb-6 max-w-md">
        Usta panelini yüklerken beklenmedik bir sorunla karşılaştık. Lütfen sayfayı yenilemeyi deneyin.
      </p>
      <Button onClick={() => reset()} variant="default">
        Tekrar Dene / Try Again
      </Button>
    </div>
  )
}
