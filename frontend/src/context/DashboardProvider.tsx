import type { ReactNode } from 'react'
import { DashboardContext } from './DashboardContext'
import { MOCK_DASHBOARD_DATA } from '../services/dashboardData'

interface DashboardProviderProps {
  children: ReactNode
}

function DashboardProvider({ children }: DashboardProviderProps) {
  return (
    <DashboardContext.Provider value={MOCK_DASHBOARD_DATA}>
      {children}
    </DashboardContext.Provider>
  )
}

export default DashboardProvider
