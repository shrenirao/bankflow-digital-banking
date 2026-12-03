import { createContext } from 'react'
import type { DashboardData } from '../services/dashboardData'

export const DashboardContext = createContext<DashboardData | null>(null)

