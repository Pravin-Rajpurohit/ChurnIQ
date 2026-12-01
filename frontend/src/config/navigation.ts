import {
  LayoutDashboard,
  Users,
  BrainCircuit,
  FileSpreadsheet,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

interface NavigationItem {
  label: string
  path: string
  icon: LucideIcon
  description: string
}

export const navigationItems: NavigationItem[] = [
  {
    label: 'Overview',
    path: '/',
    icon: LayoutDashboard,
    description: 'Model performance and churn analytics',
  },
  {
    label: 'Customer Prediction',
    path: '/predict',
    icon: Users,
    description: 'Predict individual customer churn risk',
  },
  {
    label: 'AI Explainability',
    path: '/explain',
    icon: BrainCircuit,
    description: 'Understand model prediction decisions',
  },
  {
    label: 'Batch Prediction',
    path: '/batch',
    icon: FileSpreadsheet,
    description: 'Analyze multiple customers using CSV files',
  },
]