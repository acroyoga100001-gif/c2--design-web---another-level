'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen pt-32 p-4">
      <h2 className="text-2xl md:text-3xl font-heading text-brand-dark mb-4">
        Something went wrong!
      </h2>
      <p className="text-brand-gray mb-6 text-center max-w-md">
        {error.message || 'An unexpected error occurred while loading the event.'}
      </p>
      <div className="flex gap-4">
        <button
          onClick={reset}
          className="px-6 py-3 bg-brand-accent text-white rounded-lg hover:bg-brand-teal transition-colors font-heading"
        >
          Try again
        </button>
        <Link
          href="/"
          className="px-6 py-3 bg-white border border-brand-accent text-brand-accent rounded-lg hover:bg-brand-accent/10 transition-colors font-heading"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}







