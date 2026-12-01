import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[65vh] flex-col items-center justify-center text-center">
      <span className="text-8xl font-bold text-brand-primary">
        404
      </span>

      <h1 className="mt-4 text-2xl font-semibold text-ink-primary">
        Page not found
      </h1>

      <p className="mt-2 text-ink-secondary">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>
    </section>
  )
}