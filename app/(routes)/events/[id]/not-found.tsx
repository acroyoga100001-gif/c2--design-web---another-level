import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen pt-32 p-4">
      <h2 className="text-4xl md:text-5xl font-heading text-brand-dark mb-4">
        Event Not Found
      </h2>
      <p className="text-brand-gray mb-6 text-center max-w-md">
        The event you're looking for doesn't exist or has been removed.
      </p>
      <Link
        href="/"
        className="px-6 py-3 bg-brand-accent text-white rounded-lg hover:bg-brand-teal transition-colors font-heading"
      >
        Return Home
      </Link>
    </div>
  );
}







