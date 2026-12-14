import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AdminApplicationReviewCard from '../components/AdminApplicationReviewCard'
import AdminDocumentReviewCard from '../components/AdminDocumentReviewCard'
import Icon from '../components/Icon'
import OverviewCard from '../components/OverviewCard'
import { useAuth } from '../context/useAuth'
import {
  ApiError,
  ApplicationStatusCode,
  getAdminApplications,
  getAdminDocuments,
  getAdminDocumentFile,
  KycDocumentStatusCode,
  reviewAdminApplication,
  reviewAdminDocument,
  type ApplicationResponse,
  type ApplicationReviewDecision,
  type DocumentResponse,
  type DocumentReviewDecision,
} from '../services/dashboardApi'
import './AdminDashboard.css'

type AdminQueue = 'applications' | 'documents'
type ReviewTarget = { type: AdminQueue; id: string }

interface ReviewFeedback extends ReviewTarget {
  type: AdminQueue
  id: string
  outcome: 'success' | 'error'
  message: string
}

function getErrorMessage(error: unknown, recordName: string) {
  if (!(error instanceof ApiError)) {
    return error instanceof Error
      ? error.message
      : 'An unexpected error occurred. Please try again.'
  }

  switch (error.status) {
    case 400:
      return error.message
    case 401:
      return `Your session is no longer authorized. Please sign in again. ${error.message}`
    case 403:
      return `Administrator access is required for this action. ${error.message}`
    case 404:
      return `This ${recordName} is no longer available. Refresh the list and try again. ${error.message}`
    default:
      return error.message
  }
}

function formatSearchValue(value: string) {
  return value.trim().toLocaleLowerCase()
}
type DocumentPreview = {
  document: DocumentResponse
  url: string
  contentType: string
}
function AdminDashboard() {
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()
  const [applications, setApplications] = useState<ApplicationResponse[]>([])
  const [documents, setDocuments] = useState<DocumentResponse[]>([])
  const [applicationsLoading, setApplicationsLoading] = useState(true)
  const [documentsLoading, setDocumentsLoading] = useState(true)
  const [applicationsError, setApplicationsError] = useState<string | null>(
    null,
  )
  const [documentsError, setDocumentsError] = useState<string | null>(null)
  const [activeQueue, setActiveQueue] = useState<AdminQueue>('applications')
  const [applicationStatusFilter, setApplicationStatusFilter] = useState('all')
  const [applicationSearch, setApplicationSearch] = useState('')
  const [documentStatusFilter, setDocumentStatusFilter] = useState('all')
  const [documentSearch, setDocumentSearch] = useState('')
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null)
  const [reviewFeedback, setReviewFeedback] = useState<ReviewFeedback | null>(
    null,
  )
  const [previewDocument, setPreviewDocument] =
    useState<DocumentResponse | null>(null)
  const [documentPreview, setDocumentPreview] =
    useState<DocumentPreview | null>(null)
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null)
  const [previewError, setPreviewError] = useState<string | null>(null)
  const previewRequestId = useRef(0)
  const previewUrl = useRef<string | null>(null)
  const reviewInProgress = useRef(false)

  const closeDocumentPreview = useCallback(() => {
    previewRequestId.current += 1

    if (previewUrl.current) {
      URL.revokeObjectURL(previewUrl.current)
      previewUrl.current = null
    }

    setPreviewDocument(null)
    setDocumentPreview(null)
    setPreviewLoadingId(null)
    setPreviewError(null)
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
      setApplications(await getAdminApplications(token))
    } catch (error) {
      setApplicationsError(getErrorMessage(error, 'application'))
    } finally {
      setApplicationsLoading(false)
    }
  }, [token])

  const refreshDocuments = useCallback(async () => {
    setDocumentsLoading(true)
    setDocumentsError(null)

    if (!token) {
      setDocumentsError('Your session is unavailable. Please sign in again.')
      setDocumentsLoading(false)
      return
    }

    try {
      setDocuments(await getAdminDocuments(token))
    } catch (error) {
      setDocumentsError(getErrorMessage(error, 'document'))
    } finally {
      setDocumentsLoading(false)
    }
  }, [token])

  useEffect(() => {
    void refreshApplications()
    void refreshDocuments()
  }, [refreshApplications, refreshDocuments])

  useEffect(
    () => () => {
      previewRequestId.current += 1
      if (previewUrl.current) {
        URL.revokeObjectURL(previewUrl.current)
        previewUrl.current = null
      }
    },
    [],
  )

  useEffect(() => {
    if (!previewDocument) {
      return
    }

    function handlePreviewKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeDocumentPreview()
      }
    }

    window.addEventListener('keydown', handlePreviewKeyDown)
    return () => window.removeEventListener('keydown', handlePreviewKeyDown)
  }, [previewDocument, closeDocumentPreview])

  const filteredApplications = useMemo(() => {
    const search = formatSearchValue(applicationSearch)

    return applications.filter((application) => {
      const matchesStatus =
        applicationStatusFilter === 'all' ||
        application.status === Number(applicationStatusFilter)
      const matchesSearch =
        !search ||
        application.applicationNumber.toLocaleLowerCase().includes(search) ||
        application.productName.toLocaleLowerCase().includes(search)

      return matchesStatus && matchesSearch
    })
  }, [applicationSearch, applicationStatusFilter, applications])

  const filteredDocuments = useMemo(() => {
    const search = formatSearchValue(documentSearch)

    return documents.filter((document) => {
      const matchesStatus =
        documentStatusFilter === 'all' ||
        document.status === Number(documentStatusFilter)
      const matchesSearch =
        !search ||
        document.fileName.toLocaleLowerCase().includes(search) ||
        document.applicationId.toLocaleLowerCase().includes(search)

      return matchesStatus && matchesSearch
    })
  }, [documentSearch, documentStatusFilter, documents])

  const applicationCountsUnavailable =
    applications.length === 0 &&
    (applicationsLoading || applicationsError !== null)
  const documentCountsUnavailable =
    documents.length === 0 && (documentsLoading || documentsError !== null)

  const overviewCards = [
    {
      label: 'Total applications',
      value: applicationCountsUnavailable ? null : applications.length,
      detail: 'All applications in the review queue',
      icon: 'applications' as const,
      tone: 'navy' as const,
    },
    {
      label: 'Awaiting review',
      value: applicationCountsUnavailable
        ? null
        : applications.filter(
            (application) =>
              application.status === ApplicationStatusCode.Submitted ||
              application.status === ApplicationStatusCode.UnderReview,
          ).length,
      detail: 'Submitted or under review',
      icon: 'review' as const,
      tone: 'amber' as const,
    },
    {
      label: 'Approved applications',
      value: applicationCountsUnavailable
        ? null
        : applications.filter(
            (application) =>
              application.status === ApplicationStatusCode.Approved,
          ).length,
      detail: 'Current approved status',
      icon: 'approved' as const,
      tone: 'green' as const,
    },
    {
      label: 'Rejected applications',
      value: applicationCountsUnavailable
        ? null
        : applications.filter(
            (application) =>
              application.status === ApplicationStatusCode.Rejected,
          ).length,
      detail: 'Current rejected status',
      icon: 'close' as const,
      tone: 'violet' as const,
    },
    {
      label: 'Total documents',
      value: documentCountsUnavailable ? null : documents.length,
      detail: 'Uploaded KYC documents',
      icon: 'documents' as const,
      tone: 'navy' as const,
    },
    {
      label: 'Pending documents',
      value: documentCountsUnavailable
        ? null
        : documents.filter(
            (document) =>
              document.status === KycDocumentStatusCode.Pending,
          ).length,
      detail: 'Awaiting document review',
      icon: 'pending' as const,
      tone: 'amber' as const,
    },
  ]

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  async function handleDocumentPreview(document: DocumentResponse) {
    const requestId = ++previewRequestId.current

    if (previewUrl.current) {
      URL.revokeObjectURL(previewUrl.current)
      previewUrl.current = null
    }

    setPreviewDocument(document)
    setDocumentPreview(null)
    setPreviewError(null)
    setPreviewLoadingId(null)

    if (!token) {
      setPreviewError('Your session is unavailable. Please sign in again.')
      return
    }

    setPreviewLoadingId(document.id)

    try {
      const blob = await getAdminDocumentFile(token, document.id)

      if (requestId !== previewRequestId.current) {
        return
      }

      const url = URL.createObjectURL(blob)
      previewUrl.current = url

      setDocumentPreview({
        document,
        url,
        contentType: blob.type || 'application/octet-stream',
      })
    } catch (error) {
      if (requestId === previewRequestId.current) {
        setPreviewError(getErrorMessage(error, 'document'))
      }
    } finally {
      if (requestId === previewRequestId.current) {
        setPreviewLoadingId(null)
      }
    }
  }

  async function handleApplicationReview(
    application: ApplicationResponse,
    newStatus: ApplicationReviewDecision,
    reason: string,
  ) {
    if (reviewInProgress.current) {
      return
    }

    if (!token) {
      setReviewFeedback({
        type: 'applications',
        id: application.id,
        outcome: 'error',
        message: 'Your session is unavailable. Please sign in again.',
      })
      return
    }

    reviewInProgress.current = true
    setReviewTarget({ type: 'applications', id: application.id })
    setReviewFeedback(null)

    try {
      const updatedApplication = await reviewAdminApplication(
        token,
        application.id,
        { newStatus, reason },
      )
      setApplications((current) =>
        current.map((item) =>
          item.id === updatedApplication.id ? updatedApplication : item,
        ),
      )
      setReviewFeedback({
        type: 'applications',
        id: application.id,
        outcome: 'success',
        message: `${application.applicationNumber} was reviewed successfully.`,
      })
      await refreshApplications()
    } catch (error) {
      setReviewFeedback({
        type: 'applications',
        id: application.id,
        outcome: 'error',
        message: getErrorMessage(error, 'application'),
      })
    } finally {
      reviewInProgress.current = false
      setReviewTarget(null)
    }
  }

  async function handleDocumentReview(
    document: DocumentResponse,
    status: DocumentReviewDecision,
    reason: string,
  ) {
    if (reviewInProgress.current) {
      return
    }

    if (!token) {
      setReviewFeedback({
        type: 'documents',
        id: document.id,
        outcome: 'error',
        message: 'Your session is unavailable. Please sign in again.',
      })
      return
    }

    reviewInProgress.current = true
    setReviewTarget({ type: 'documents', id: document.id })
    setReviewFeedback(null)

    try {
      const updatedDocument = await reviewAdminDocument(token, document.id, {
        status,
        reason,
      })
      setDocuments((current) =>
        current.map((item) =>
          item.id === updatedDocument.id ? updatedDocument : item,
        ),
      )
      setReviewFeedback({
        type: 'documents',
        id: document.id,
        outcome: 'success',
        message: `${document.fileName} was reviewed successfully.`,
      })
      await refreshDocuments()
    } catch (error) {
      setReviewFeedback({
        type: 'documents',
        id: document.id,
        outcome: 'error',
        message: getErrorMessage(error, 'document'),
      })
    } finally {
      reviewInProgress.current = false
      setReviewTarget(null)
    }
  }

  const applicationsUnavailable =
    applications.length === 0 &&
    (applicationsLoading || applicationsError !== null)
  const documentsUnavailable =
    documents.length === 0 && (documentsLoading || documentsError !== null)

  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard__header">
        <Link className="admin-dashboard__brand" to="/">
          <span className="admin-dashboard__brand-mark">bf</span>
          bankflow
        </Link>
        <div className="admin-dashboard__user">
          <div>
            <strong>{user?.name ?? 'Administrator'}</strong>
            <span>Admin workspace</span>
          </div>
          <button type="button" onClick={handleLogout}>
            <Icon name="logout" size={16} />
            Sign out
          </button>
        </div>
      </header>

      <main className="admin-dashboard__content">
        <section className="admin-dashboard__intro">
          <div>
            <span className="admin-dashboard__eyebrow">
              BANKFLOW OPERATIONS
            </span>
            <h1>Admin Workspace</h1>
            <p>
              Review banking applications and submitted KYC document
              information.
            </p>
          </div>
          <div className="admin-dashboard__refresh-actions">
            <button
              disabled={applicationsLoading}
              type="button"
              onClick={() => void refreshApplications()}
            >
              {applicationsLoading ? 'Refreshing…' : 'Refresh applications'}
            </button>
            <button
              disabled={documentsLoading}
              type="button"
              onClick={() => void refreshDocuments()}
            >
              {documentsLoading ? 'Refreshing…' : 'Refresh documents'}
            </button>
          </div>
        </section>

        <section
          aria-label="Operations overview"
          className="admin-dashboard__overview"
        >
          {overviewCards.map((card) => (
            <OverviewCard key={card.label} {...card} />
          ))}
        </section>

        <section className="admin-dashboard__queues">
          <div className="admin-dashboard__tabs" aria-label="Review queues">
            <button
              aria-pressed={activeQueue === 'applications'}
              className={
                activeQueue === 'applications'
                  ? 'admin-dashboard__tab admin-dashboard__tab--active'
                  : 'admin-dashboard__tab'
              }
              type="button"
              onClick={() => setActiveQueue('applications')}
            >
              Applications
              <span>
                {applicationsUnavailable ? '—' : applications.length}
              </span>
            </button>
            <button
              aria-pressed={activeQueue === 'documents'}
              className={
                activeQueue === 'documents'
                  ? 'admin-dashboard__tab admin-dashboard__tab--active'
                  : 'admin-dashboard__tab'
              }
              type="button"
              onClick={() => setActiveQueue('documents')}
            >
              Documents
              <span>{documentsUnavailable ? '—' : documents.length}</span>
            </button>
          </div>

          {activeQueue === 'applications' ? (
            <section
              aria-labelledby="admin-applications-heading"
              className="admin-dashboard__queue"
            >
              <div className="admin-dashboard__queue-header">
                <div>
                  <span className="admin-dashboard__eyebrow">
                    APPLICATION REVIEW
                  </span>
                  <h2 id="admin-applications-heading">
                    Banking applications
                  </h2>
                </div>
                <div className="admin-dashboard__filters">
                  <label>
                    <span>Search</span>
                    <input
                      type="search"
                      value={applicationSearch}
                      placeholder="Application number or product"
                      onChange={(event) =>
                        setApplicationSearch(event.currentTarget.value)
                      }
                    />
                  </label>
                  <label>
                    <span>Status</span>
                    <select
                      value={applicationStatusFilter}
                      onChange={(event) =>
                        setApplicationStatusFilter(event.currentTarget.value)
                      }
                    >
                      <option value="all">All statuses</option>
                      <option value={ApplicationStatusCode.Draft}>Draft</option>
                      <option value={ApplicationStatusCode.Submitted}>
                        Submitted
                      </option>
                      <option value={ApplicationStatusCode.UnderReview}>
                        Under review
                      </option>
                      <option value={ApplicationStatusCode.DocumentsRequired}>
                        Documents required
                      </option>
                      <option value={ApplicationStatusCode.Approved}>
                        Approved
                      </option>
                      <option value={ApplicationStatusCode.Rejected}>
                        Rejected
                      </option>
                    </select>
                  </label>
                </div>
              </div>

              {applicationsError && (
                <div className="admin-dashboard__error" role="alert">
                  <p>{applicationsError}</p>
                  <button
                    disabled={applicationsLoading}
                    type="button"
                    onClick={() => void refreshApplications()}
                  >
                    Try again
                  </button>
                </div>
              )}
              {applicationsLoading && applications.length === 0 && (
                <p className="admin-dashboard__message" role="status">
                  Loading applications…
                </p>
              )}
              {!applicationsLoading &&
                !applicationsError &&
                applications.length === 0 && (
                  <p className="admin-dashboard__message">
                    No applications are available for review.
                  </p>
                )}
              {applicationsLoading && applications.length > 0 && (
                <p className="admin-dashboard__refreshing" role="status">
                  Refreshing application data…
                </p>
              )}
              {!applicationsLoading &&
                !applicationsError &&
                applications.length > 0 &&
                filteredApplications.length === 0 && (
                  <p className="admin-dashboard__message">
                    No applications match the selected filters.
                  </p>
                )}
              {filteredApplications.length > 0 && (
                <div className="admin-dashboard__record-list">
                  {filteredApplications.map((application) => (
                    <AdminApplicationReviewCard
                      application={application}
                      feedback={
                        reviewFeedback?.type === 'applications' &&
                        reviewFeedback.id === application.id
                          ? {
                              type: reviewFeedback.outcome,
                              message: reviewFeedback.message,
                            }
                          : null
                      }
                      isAnyReviewing={reviewTarget !== null}
                      isReviewing={
                        reviewTarget?.type === 'applications' &&
                        reviewTarget.id === application.id
                      }
                      key={application.id}
                      onReview={handleApplicationReview}
                    />
                  ))}
                </div>
              )}
              {applicationsUnavailable && !applicationsLoading && (
                <p className="admin-dashboard__message">
                  Application totals are unavailable until the list loads.
                </p>
              )}
            </section>
          ) : (
            <section
              aria-labelledby="admin-documents-heading"
              className="admin-dashboard__queue"
            >
              <div className="admin-dashboard__queue-header">
                <div>
                  <span className="admin-dashboard__eyebrow">
                    DOCUMENT REVIEW
                  </span>
                  <h2 id="admin-documents-heading">KYC documents</h2>
                </div>
                <div className="admin-dashboard__filters">
                  <label>
                    <span>Search</span>
                    <input
                      type="search"
                      value={documentSearch}
                      placeholder="File name or application ID"
                      onChange={(event) =>
                        setDocumentSearch(event.currentTarget.value)
                      }
                    />
                  </label>
                  <label>
                    <span>Status</span>
                    <select
                      value={documentStatusFilter}
                      onChange={(event) =>
                        setDocumentStatusFilter(event.currentTarget.value)
                      }
                    >
                      <option value="all">All statuses</option>
                      <option value={KycDocumentStatusCode.Pending}>
                        Pending
                      </option>
                      <option value={KycDocumentStatusCode.Verified}>
                        Verified
                      </option>
                      <option value={KycDocumentStatusCode.Rejected}>
                        Rejected
                      </option>
                    </select>
                  </label>
                </div>
              </div>


              {documentsError && (
                <div className="admin-dashboard__error" role="alert">
                  <p>{documentsError}</p>
                  <button
                    disabled={documentsLoading}
                    type="button"
                    onClick={() => void refreshDocuments()}
                  >
                    Try again
                  </button>
                </div>
              )}
              {documentsLoading && documents.length === 0 && (
                <p className="admin-dashboard__message" role="status">
                  Loading documents…
                </p>
              )}
              {!documentsLoading &&
                !documentsError &&
                documents.length === 0 && (
                  <p className="admin-dashboard__message">
                    No KYC documents are available for review.
                  </p>
                )}
              {documentsLoading && documents.length > 0 && (
                <p className="admin-dashboard__refreshing" role="status">
                  Refreshing document data…
                </p>
              )}
              {!documentsLoading &&
                !documentsError &&
                documents.length > 0 &&
                filteredDocuments.length === 0 && (
                  <p className="admin-dashboard__message">
                    No documents match the selected filters.
                  </p>
                )}
              {filteredDocuments.length > 0 && (
                <div className="admin-dashboard__record-list">
                  {filteredDocuments.map((document) => (
                    <AdminDocumentReviewCard
                      document={document}
                      isPreviewing={previewLoadingId === document.id}
                      onPreview={handleDocumentPreview}
                      feedback={
                        reviewFeedback?.type === 'documents' &&
                        reviewFeedback.id === document.id
                          ? {
                              type: reviewFeedback.outcome,
                              message: reviewFeedback.message,
                            }
                          : null
                      }
                      isAnyReviewing={reviewTarget !== null}
                      isReviewing={
                        reviewTarget?.type === 'documents' &&
                        reviewTarget.id === document.id
                      }
                      key={document.id}
                      onReview={handleDocumentReview}
                    />
                  ))}
                </div>
              )}
              {documentsUnavailable && !documentsLoading && (
                <p className="admin-dashboard__message">
                  Document totals are unavailable until the list loads.
                </p>
              )}
            </section>
          )}
        </section>
      </main>
      {previewDocument && (
        <div
          className="admin-document-preview-modal__backdrop"
          role="presentation"
          onClick={closeDocumentPreview}
        >
          <section
            aria-labelledby="admin-document-preview-title"
            aria-modal="true"
            className="admin-document-preview-modal"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="admin-document-preview-modal__header">
              <div>
                <span className="admin-dashboard__eyebrow">
                  KYC DOCUMENT
                </span>
                <h2 id="admin-document-preview-title">
                  {previewDocument.fileName}
                </h2>
              </div>
              <button
                aria-label="Close document preview"
                className="admin-document-preview-modal__close"
                type="button"
                onClick={closeDocumentPreview}
              >
                <span aria-hidden="true">&times;</span>
                <span>Close</span>
              </button>
            </header>
            <div className="admin-document-preview-modal__body">
              {previewLoadingId === previewDocument.id && (
                <p
                  className="admin-document-preview-modal__loading"
                  role="status"
                >
                  Loading document…
                </p>
              )}
              {previewError && (
                <p className="admin-document-preview-modal__error" role="alert">
                  {previewError}
                </p>
              )}
              {documentPreview && (
                <>
                  {documentPreview.contentType
                    .toLowerCase()
                    .startsWith('image/') && (
                    <img
                      alt={`Preview of ${documentPreview.document.fileName}`}
                      className="admin-document-preview-modal__image"
                      src={documentPreview.url}
                    />
                  )}
                  {documentPreview.contentType.toLowerCase() ===
                    'application/pdf' && (
                    <iframe
                      className="admin-document-preview-modal__pdf"
                      title={`Preview of ${documentPreview.document.fileName}`}
                      src={documentPreview.url}
                    />
                  )}
                  {!documentPreview.contentType
                    .toLowerCase()
                    .startsWith('image/') &&
                    documentPreview.contentType.toLowerCase() !==
                      'application/pdf' && (
                      <p className="admin-document-preview-modal__unsupported">
                        Preview is not available for this file type. Download
                        the document to view it.
                      </p>
                    )}
                  <a
                    className="admin-document-preview-modal__download"
                    download={documentPreview.document.fileName}
                    href={documentPreview.url}
                  >
                    Download document
                  </a>
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
