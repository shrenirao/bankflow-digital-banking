export type ApplicationStatus =
  | 'Under review'
  | 'Approved'
  | 'Documents required'
  | 'Submitted'

export interface CustomerProfile {
  firstName: string
  fullName: string
  membership: string
}

export interface BankingProduct {
  id: string
  name: string
  description: string
  detail: string
  kind: 'savings' | 'loan'
}

export interface RecentApplication {
  id: string
  name: string
  reference: string
  status: ApplicationStatus
  updated: string
}

export interface DashboardData {
  customer: CustomerProfile
  products: BankingProduct[]
  applications: RecentApplication[]
  unreadNotifications: number
}

// Temporary dashboard fixtures for the UI milestone; replace with API data later.
export const MOCK_DASHBOARD_DATA: DashboardData = {
  customer: {
    firstName: 'Jordan',
    fullName: 'Jordan Lee',
    membership: 'Personal banking',
  },
  products: [
    {
      id: 'savings',
      name: 'Savings Account',
      description:
        'Build your savings with a flexible account designed for everyday life.',
      detail: 'No monthly maintenance fee',
      kind: 'savings',
    },
    {
      id: 'personal-loan',
      name: 'Personal Loan',
      description:
        'Get a little closer to your goals with simple, predictable borrowing.',
      detail: 'Flexible repayment options',
      kind: 'loan',
    },
  ],
  applications: [
    {
      id: 'savings-application',
      name: 'Savings Account',
      reference: 'BF-2026-00418',
      status: 'Under review',
      updated: 'Today, 9:42 AM',
    },
    {
      id: 'personal-loan-application',
      name: 'Personal Loan',
      reference: 'BF-2026-00376',
      status: 'Approved',
      updated: 'Yesterday',
    },
    {
      id: 'savings-application-secondary',
      name: 'Savings Account',
      reference: 'BF-2026-00291',
      status: 'Documents required',
      updated: 'Nov 28, 2026',
    },
    {
      id: 'personal-loan-application-secondary',
      name: 'Personal Loan',
      reference: 'BF-2026-00154',
      status: 'Submitted',
      updated: 'Nov 21, 2026',
    },
  ],
  unreadNotifications: 2,
}
