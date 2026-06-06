'use client'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ShieldAlert } from 'lucide-react'

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Admin segment error:', error)
  }, [error])

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center min-h-[50vh]">
      <div className="bg-red-50 p-4 rounded-full mb-4">
        <ShieldAlert className="h-8 w-8 text-red-600" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Admin Panel Error</h2>
      <p className="text-gray-500 mb-6 max-w-md">
        An unexpected error occurred in the admin panel.
      </p>
      <Button onClick={() => reset()} variant="destructive">
        Retry
      </Button>
    </div>
  )
}
