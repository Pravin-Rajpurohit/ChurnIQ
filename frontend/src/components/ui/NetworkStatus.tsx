import { WifiOff } from 'lucide-react'

import { useNetworkStatus } from '../../hooks/useNetworkStatus'

export default function NetworkStatus() {
  const isOnline = useNetworkStatus()

  if (isOnline) {
    return null
  }

  return (
    <div
      role="alert"
      className="flex items-center justify-center gap-3 border-b border-orange-200 bg-orange-50 px-4 py-3 text-orange-800"
    >
      <WifiOff
        size={18}
        className="shrink-0"
      />

      <p className="text-sm font-medium">
        You are currently offline. Some application
        features may be unavailable.
      </p>
    </div>
  )
}