import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

import RiskBadge from '../../components/ui/RiskBadge'

import type { RiskLevel } from '../../types/prediction.types'

describe('RiskBadge', () => {
  const riskLevels: RiskLevel[] = [
    'Low',
    'Medium',
    'High',
    'Very High',
  ]

  it.each(riskLevels)(
    'renders %s risk correctly',
    (riskLevel) => {
      render(<RiskBadge riskLevel={riskLevel} />)

      expect(
        screen.getByText(`${riskLevel} Risk`),
      ).toBeInTheDocument()
    },
  )
})