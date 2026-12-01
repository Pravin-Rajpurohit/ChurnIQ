import { Menu, ChevronRight, Cpu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { navigationItems } from '../../config/navigation'

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const location = useLocation()

  const currentPage = navigationItems.find(
    (item) => item.path === location.pathname,
  )

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line-default bg-surface-card px-4 sm:px-6 lg:px-8">

      {/* Left section */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-ink-primary hover:bg-surface-muted lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="hidden text-ink-secondary sm:inline">
            Workspace
          </span>

          <ChevronRight
            size={15}
            className="hidden text-ink-secondary sm:block"
          />

          <span className="font-semibold text-ink-primary">
            {currentPage?.label ?? 'Page not found'}
          </span>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 rounded-full bg-surface-muted px-3 py-2">
        <Cpu size={16} className="text-brand-primary" />

        <span className="text-xs font-medium text-brand-primary">
          XGBoost Model
        </span>
      </div>
    </header>
  )
}