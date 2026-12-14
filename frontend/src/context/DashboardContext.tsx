import { createContext } from 'react'
import type { DashboardContextValue } from '../services/dashboardData'

export const DashboardContext = createContext<DashboardContextValue | null>(null)

