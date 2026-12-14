import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { DashboardContext } from './DashboardContext'
import { useAuth } from './useAuth'
import {
  createApplication,
  getMyApplications,
  getProducts,
  isValidGuid,
  type ApplicationResponse,
} from '../services/dashboardApi'
import {
  MOCK_UNREAD_NOTIFICATIONS,
  getApplicationStatusLabel,
  type BankingProduct,
  type RecentApplication,
} from '../services/dashboardData'

interface DashboardProviderProps {
  children: ReactNode
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred. Please try again.'
}

function mapApplication(application: ApplicationResponse): RecentApplication {
  const submittedAt = new Date(application.submittedAt)

  return {
    id: application.id,
    name: application.productName,
    reference: application.applicationNumber,
    status: getApplicationStatusLabel(application.status),
    updated: Number.isNaN(submittedAt.getTime())
      ? 'Date unavailable'
      : new Intl.DateTimeFormat(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(submittedAt),
  }
}

function DashboardProvider({ children }: DashboardProviderProps) {
  const { token } = useAuth()
  const [products, setProducts] = useState<BankingProduct[]>([])
  const [applications, setApplications] = useState<RecentApplication[]>([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState<string | null>(null)
  const [applicationsLoading, setApplicationsLoading] = useState(true)
  const [applicationsError, setApplicationsError] = useState<string | null>(
    null,
  )
  const [applyingProductId, setApplyingProductId] = useState<string | null>(
    null,
  )
  const [applicationFeedback, setApplicationFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)
  const submissionInProgress = useRef(false)

  const refreshProducts = useCallback(async () => {
    setProductsLoading(true)
    setProductsError(null)

    try {
      setProducts(await getProducts())
    } catch (error) {
      setProductsError(getErrorMessage(error))
    } finally {
      setProductsLoading(false)
    }
  }, [])

  const refreshApplications = useCallback(async () => {
    setApplicationsLoading(true)
    setApplicationsError(null)

    if (!token) {
      setApplicationsError('Your session is unavailable. Please sign in again.')
      setApplicationsLoading(false)
      return
    }

    try {
      const response = await getMyApplications(token)
      setApplications(response.map(mapApplication))
    } catch (error) {
      setApplicationsError(getErrorMessage(error))
    } finally {
      setApplicationsLoading(false)
    }
  }, [token])

  const applyForProduct = useCallback(
    async (product: BankingProduct) => {
      if (submissionInProgress.current) {
        return
      }

      if (!isValidGuid(product.id)) {
        setApplicationFeedback({
          type: 'error',
          message: 'Choose a valid banking product before applying.',
        })
        return
      }

      if (!token) {
        setApplicationFeedback({
          type: 'error',
          message: 'Your session is unavailable. Please sign in again.',
        })
        return
      }

      submissionInProgress.current = true
      setApplyingProductId(product.id)
      setApplicationFeedback(null)

      try {
        await createApplication(token, product.id)
        setApplicationFeedback({
          type: 'success',
          message: `Your application for ${product.name} was submitted.`,
        })
        await refreshApplications()
      } catch (error) {
        setApplicationFeedback({
          type: 'error',
          message: getErrorMessage(error),
        })
      } finally {
        submissionInProgress.current = false
        setApplyingProductId(null)
      }
    },
    [refreshApplications, token],
  )

  useEffect(() => {
    void refreshProducts()
  }, [refreshProducts])

  useEffect(() => {
    void refreshApplications()
  }, [refreshApplications])

  const value = {
    products,
    applications,
    mockUnreadNotifications: MOCK_UNREAD_NOTIFICATIONS,
    productsLoading,
    productsError,
    applicationsLoading,
    applicationsError,
    applyingProductId,
    applicationFeedback,
    refreshProducts,
    refreshApplications,
    applyForProduct,
  }

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  )
}

export default DashboardProvider
