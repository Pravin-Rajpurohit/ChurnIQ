import { NavLink } from 'react-router-dom'
import { Activity, X } from 'lucide-react'
import { navigationItems } from '../../config/navigation'
import { useHealth, useReadiness } from '../../hooks/useHealth'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export default function Sidebar({
  isOpen,
  onClose,
}: SidebarProps) {

  // Health check hooks
  const health = useHealth()
  const readiness = useReadiness()

  const isOnline =
    health.isSuccess &&
    !health.isError &&
    health.data?.status === 'healthy'

  const isReady =
    readiness.isSuccess &&
    !readiness.isError &&
    readiness.data?.status === 'ready'

  const isChecking =
    health.isPending || readiness.isPending

  const statusLabel = isChecking
    ? 'Checking connection...'
    : !isOnline
      ? 'Backend Offline'
      : isReady
        ? 'All Systems Operational'
        : 'Services Not Ready'

  const statusColor = isChecking
    ? 'bg-yellow-400'
    : !isOnline
      ? 'bg-red-400'
      : isReady
        ? 'bg-green-400'
        : 'bg-orange-400'

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-64 flex-col
          bg-brand-primary text-white
          transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Branding */}
        <div className="flex items-center justify-between px-6 py-8">
          <div>
            <div className="flex items-center gap-2">
              <Activity
                size={28}
                className="text-orange-300"
              />

              <h1 className="text-2xl font-bold tracking-tight">
                Churn
                <span className="text-orange-300">IQ</span>
              </h1>
            </div>

            <p className="mt-2 text-[10px] uppercase tracking-widest text-white/60">
              Customer Intelligence
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4">
          <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-widest text-white/50">
            Workspace
          </p>

          <div className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3
                    text-sm font-medium transition-colors
                    ${
                      isActive
                        ? 'bg-brand-secondary text-white'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 px-6 py-5">
          <div
            className="flex items-center gap-2"
            role="status"
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${statusColor}`}
            />

            <span className="text-xs text-white/80">
              {statusLabel}
            </span>
          </div>

          <p className="mt-3 text-xs text-white/50">
            ChurnIQ v1.0.0
          </p>
        </div>
      </aside>
    </>
  )
}