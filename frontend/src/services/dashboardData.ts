export type ApplicationStatus =
  | 'Draft'
  | 'Under review'
  | 'Approved'
  | 'Documents required'
  | 'Submitted'
  | 'Rejected'
  | 'Status unavailable'

export function getApplicationStatusLabel(status: number): ApplicationStatus {
  switch (status) {
    case 0:
      return 'Draft'
    case 1:
      return 'Submitted'
    case 2:
      return 'Under review'
    case 3:
      return 'Documents required'
    case 4:
      return 'Approved'
    case 5:
      return 'Rejected'
    default:
      return 'Status unavailable'
  }
}

export interface BankingProduct {
  id: string
  name: string
  productType: string
  description: string
}

export interface RecentApplication {
  id: string
  name: string
  reference: string
  status: ApplicationStatus
  updated: string
}

export interface DashboardData {
  products: BankingProduct[]
  applications: RecentApplication[]
  mockUnreadNotifications: number
}

export interface ApplicationFeedback {
  type: 'success' | 'error'
  message: string
}

export interface DashboardContextValue extends DashboardData {
  productsLoading: boolean
  productsError: string | null
  applicationsLoading: boolean
  applicationsError: string | null
  applyingProductId: string | null
  applicationFeedback: ApplicationFeedback | null
  refreshProducts: () => Promise<void>
  refreshApplications: () => Promise<void>
  applyForProduct: (product: BankingProduct) => Promise<void>
}

export const MOCK_UNREAD_NOTIFICATIONS = 2
