'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="tr">
      <body>
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-900 font-sans p-4">
          <div className="max-w-md w-full bg-white shadow-xl rounded-2xl p-8 text-center space-y-4 border border-gray-100">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold">Beklenmeyen Bir Hata Oluştu!</h2>
            <p className="text-gray-500 text-sm">
              Sistem yöneticilerimize otomatik olarak hata raporu gönderildi. Sorunu en kısa sürede çözeceğiz.
            </p>
            <button
              onClick={() => reset()}
              className="mt-6 w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-4 rounded-xl transition-colors"
            >
              Yeniden Dene
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
