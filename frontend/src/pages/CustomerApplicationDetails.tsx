import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import ApplicationStatusBadge from '../components/ApplicationStatusBadge'
import {
  ApiError,
  getApplicationDetails,
  getApplicationHistory,
  isValidGuid,
  uploadApplicationDocument,
  type ApplicationHistoryResponse,
  type ApplicationResponse,
  type DocumentResponse,
  type KycDocumentType,
} from '../services/dashboardApi'
import { getApplicationStatusLabel } from '../services/dashboardData'
import { useAuth } from '../context/useAuth'
import './CustomerApplicationDetails.css'

const documentTypeOptions: {
  value: KycDocumentType
  label: string
}[] = [
  { value: 0, label: 'Aadhaar' },
  { value: 1, label: 'PAN' },
  { value: 2, label: 'Address proof' },
  { value: 3, label: 'Income proof' },
  { value: 4, label: 'Other' },
]

const maximumFileSize = 5 * 1024 * 1024
const allowedExtensions = new Set(['.pdf', '.jpg', '.jpeg', '.png'])
const allowedMimeTypes = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
])

function getError(error: unknown) {
  return error instanceof Error
    ? error
    : new Error('An unexpected error occurred. Please try again.')
}

function formatDateTime(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date)
}

function getFileValidationError(file: File) {
  if (file.size === 0) {
    return 'The selected file is empty. Choose a different file.'
  }

  if (file.size > maximumFileSize) {
    return 'File size must not exceed 5 MiB.'
  }

  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
  if (!allowedExtensions.has(extension)) {
    return 'Choose a PDF, JPG, JPEG, or PNG file.'
  }

  if (!allowedMimeTypes.has(file.type)) {
    return 'The selected file must have a PDF, JPG, JPEG, or PNG format.'
  }

  return null
}

function getDocumentTypeLabel(documentType: number) {
  return (
    documentTypeOptions.find((option) => option.value === documentType)?.label ??
    'Unknown document type'
  )
}

function parseDocumentType(value: string): KycDocumentType | '' {
  const option = documentTypeOptions.find(
    (documentType) => String(documentType.value) === value,
  )

  return option?.value ?? ''
}

function getDocumentStatusLabel(status: number) {
  switch (status) {
    case 0:
      return 'Pending'
    case 1:
      return 'Verified'
    case 2:
      return 'Rejected'
    default:
      return 'Status unavailable'
  }
}

function formatFileSize(fileSize: number) {
  if (fileSize < 1024) {
    return `${fileSize} bytes`
  }

  return `${(fileSize / (1024 * 1024)).toFixed(2)} MiB`
}

function CustomerApplicationDetails() {
  const { id } = useParams<{ id: string }>()
  const { token } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [application, setApplication] = useState<ApplicationResponse | null>(
    null,
  )
  const [history, setHistory] = useState<ApplicationHistoryResponse[]>([])
  const [applicationLoading, setApplicationLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [applicationError, setApplicationError] = useState<Error | null>(null)
  const [historyError, setHistoryError] = useState<Error | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [selectedDocumentType, setSelectedDocumentType] = useState<
    KycDocumentType | ''
  >('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null)
  const [uploadedDocuments, setUploadedDocuments] = useState<DocumentResponse[]>(
    [],
  )
  const uploadInProgress = useRef(false)

  useEffect(() => {
    let active = true
    setApplication(null)
    setHistory([])
    setApplicationError(null)
    setHistoryError(null)
    setApplicationLoading(true)
    setHistoryLoading(true)

    if (!isValidGuid(id)) {
      setApplicationError(new Error('This application link is invalid.'))
      setApplicationLoading(false)
      setHistoryLoading(false)
      return () => {
        active = false
      }
    }

    if (!token) {
      setApplicationError(
        new Error('Your session is unavailable. Please sign in again.'),
      )
      setApplicationLoading(false)
      setHistoryLoading(false)
      return () => {
        active = false
      }
    }

    const applicationId = id
    const authenticatedToken = token

    async function loadApplication() {
      try {
        const result = await getApplicationDetails(
          authenticatedToken,
          applicationId,
        )
        if (!active) {
          return
        }

        setApplication(result)
        setApplicationLoading(false)

        try {
          const events = await getApplicationHistory(
            authenticatedToken,
            applicationId,
          )
          if (active) {
            setHistory(events)
          }
        } catch (error) {
          if (!active) {
            return
          }

          const requestError = getError(error)
          if (requestError instanceof ApiError && requestError.status === 404) {
            setApplicationError(requestError)
            setApplication(null)
          } else {
            setHistoryError(requestError)
          }
        } finally {
          if (active) {
            setHistoryLoading(false)
          }
        }
      } catch (error) {
        if (active) {
          setApplicationError(getError(error))
          setApplicationLoading(false)
          setHistoryLoading(false)
        }
      }
    }

    void loadApplication()

    return () => {
      active = false
    }
  }, [id, retryCount, token])

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (uploadInProgress.current) {
      return
    }

    if (!selectedFile) {
      setUploadError('Select a file to upload.')
      setUploadSuccess(null)
      return
    }

    if (selectedDocumentType === '') {
      setUploadError('Select a document type.')
      setUploadSuccess(null)
      return
    }

    const fileValidationError = getFileValidationError(selectedFile)
    if (fileValidationError) {
      setUploadError(fileValidationError)
      setUploadSuccess(null)
      return
    }

    if (!token || !application || !isValidGuid(id)) {
      setUploadError('Your session or application is unavailable. Try again.')
      setUploadSuccess(null)
      return
    }

    uploadInProgress.current = true
    setIsUploading(true)
    setUploadError(null)
    setUploadSuccess(null)

    try {
      const response = await uploadApplicationDocument(
        token,
        id,
        selectedFile,
        selectedDocumentType,
      )
      setUploadedDocuments((documents) => [response, ...documents])
      setUploadSuccess('Your document was uploaded successfully.')
      setSelectedFile(null)
      setSelectedDocumentType('')

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      setUploadError(getError(error).message)
    } finally {
      uploadInProgress.current = false
      setIsUploading(false)
    }
  }

  function handleFileChange(file: File | null) {
    setSelectedFile(file)
    setUploadError(file ? getFileValidationError(file) : null)
    setUploadSuccess(null)
  }

  const isNotFound =
    !isValidGuid(id) ||
    (applicationError instanceof ApiError && applicationError.status === 404)

  return (
    <div className="application-details-page">
      <header className="application-details-header">
        <Link
          className="application-details-header__brand"
          to="/customer/dashboard"
        >
          bankflow
        </Link>
        <Link
          className="application-details-header__back"
          to="/customer/dashboard"
        >
          Back to Dashboard
        </Link>
      </header>

      <main className="application-details-content">
        <div className="application-details-heading">
          <span className="application-details-heading__eyebrow">
            APPLICATION TRACKING
          </span>
          <h1>Application details</h1>
          <p>Review your application information and status history.</p>
        </div>

        {applicationLoading && (
          <section className="application-details-message" role="status">
            Loading application details…
          </section>
        )}

        {!applicationLoading && applicationError && (
          <section
            className={`application-details-message${isNotFound ? ' application-details-message--not-found' : ' application-details-message--error'}`}
            role={isNotFound ? 'status' : 'alert'}
          >
            <h2>{isNotFound ? 'Application not found' : 'Unable to load application'}</h2>
            <p>
              {isNotFound
                ? 'This application may not exist or may no longer be available.'
                : applicationError.message}
            </p>
            {!isNotFound && (
              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
              >
                Try again
              </button>
            )}
          </section>
        )}

        {!applicationLoading && application && (
          <>
            <section
              aria-labelledby="application-overview-heading"
              className="application-overview"
            >
              <div className="application-overview__header">
                <div>
                  <span className="application-details-heading__eyebrow">
                    APPLICATION OVERVIEW
                  </span>
                  <h2 id="application-overview-heading">
                    {application.productName}
                  </h2>
                </div>
                <ApplicationStatusBadge
                  status={getApplicationStatusLabel(application.status)}
                  isCurrent
                />
              </div>
              <dl className="application-overview__fields">
                <div>
                  <dt>Application number</dt>
                  <dd>{application.applicationNumber}</dd>
                </div>
                <div>
                  <dt>Submitted</dt>
                  <dd>
                    <time dateTime={application.submittedAt}>
                      {formatDateTime(application.submittedAt)}
                    </time>
                  </dd>
                </div>
                {application.decisionReason?.trim() && (
                  <div className="application-overview__decision">
                    <dt>Decision reason</dt>
                    <dd>{application.decisionReason.trim()}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section
              aria-labelledby="application-history-heading"
              className="application-history"
            >
              <div className="application-history__heading">
                <span className="application-details-heading__eyebrow">
                  STATUS UPDATES
                </span>
                <h2 id="application-history-heading">Application timeline</h2>
                <p>Updates are shown from earliest to most recent.</p>
              </div>

              {historyLoading && (
                <p className="application-details-message" role="status">
                  Loading status history…
                </p>
              )}

              {historyError && (
                <div
                  className="application-details-message application-details-message--error"
                  role="alert"
                >
                  <p>{historyError.message}</p>
                  <button
                    type="button"
                    onClick={() => setRetryCount((count) => count + 1)}
                  >
                    Try again
                  </button>
                </div>
              )}

              {!historyLoading && !historyError && history.length === 0 && (
                <p className="application-details-message">
                  No status history is available for this application.
                </p>
              )}

              {!historyLoading && !historyError && history.length > 0 && (
                <ol className="application-timeline">
                  {history.map((event, index) => {
                    const isInitialSubmission =
                      event.previousStatus === null && event.newStatus === 1
                    const isCurrent =
                      index === history.length - 1 &&
                      event.newStatus === application.status

                    return (
                      <li
                        className={`application-timeline__event${isCurrent ? ' application-timeline__event--current' : ''}`}
                        key={`${event.changedAt}-${event.newStatus}-${index}`}
                      >
                        <span
                          aria-hidden="true"
                          className="application-timeline__marker"
                        />
                        <div className="application-timeline__card">
                          <div className="application-timeline__event-heading">
                            <ApplicationStatusBadge
                              status={getApplicationStatusLabel(
                                event.newStatus,
                              )}
                              isCurrent={isCurrent}
                            />
                            {isInitialSubmission && (
                              <span className="application-timeline__initial">
                                Initial submission
                              </span>
                            )}
                            {isCurrent && (
                              <span className="application-timeline__current">
                                Current status
                              </span>
                            )}
                          </div>
                          {event.previousStatus !== null && (
                            <p className="application-timeline__previous">
                              Previous status:{' '}
                              {getApplicationStatusLabel(event.previousStatus)}
                            </p>
                          )}
                          <p className="application-timeline__reason">
                            {event.reason}
                          </p>
                          <time
                            className="application-timeline__date"
                            dateTime={event.changedAt}
                          >
                            {formatDateTime(event.changedAt)}
                          </time>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              )}
            </section>

            <section
              aria-labelledby="kyc-documents-heading"
              className="kyc-documents"
            >
              <div className="kyc-documents__heading">
                <span className="application-details-heading__eyebrow">
                  IDENTITY VERIFICATION
                </span>
                <h2 id="kyc-documents-heading">KYC Documents</h2>
                <p>
                  Upload a document to support your application. Files are
                  limited to PDF, JPG, JPEG, or PNG and 5 MiB.
                </p>
              </div>

              <p className="kyc-documents__limitation">
                Upload confirmations below are kept only for this page session.
                Previously uploaded documents are not available here.
              </p>

              <form className="kyc-upload-form" onSubmit={handleUpload}>
                <label className="kyc-upload-form__field">
                  <span>Document type</span>
                  <select
                    disabled={isUploading}
                    value={selectedDocumentType}
                    onChange={(event) => {
                      const value = event.currentTarget.value
                      setSelectedDocumentType(parseDocumentType(value))
                      setUploadError(
                        selectedFile
                          ? getFileValidationError(selectedFile)
                          : null,
                      )
                      setUploadSuccess(null)
                    }}
                  >
                    <option value="">Select a document type</option>
                    {documentTypeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="kyc-upload-form__field">
                  <span>Select file</span>
                  <input
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    disabled={isUploading}
                    ref={fileInputRef}
                    type="file"
                    onChange={(event) =>
                      handleFileChange(event.currentTarget.files?.[0] ?? null)
                    }
                  />
                </label>

                {selectedFile && (
                  <p className="kyc-upload-form__selected-file">
                    Selected: {selectedFile.name} (
                    {formatFileSize(selectedFile.size)})
                  </p>
                )}

                {uploadError && (
                  <p
                    className="kyc-upload-feedback kyc-upload-feedback--error"
                    role="alert"
                  >
                    {uploadError}
                  </p>
                )}

                {uploadSuccess && (
                  <p
                    className="kyc-upload-feedback kyc-upload-feedback--success"
                    role="status"
                  >
                    {uploadSuccess}
                  </p>
                )}

                <button
                  className="kyc-upload-form__submit"
                  disabled={isUploading}
                  type="submit"
                >
                  {isUploading ? 'Uploading…' : 'Upload Document'}
                </button>
              </form>

              {uploadedDocuments.length > 0 && (
                <div className="kyc-upload-confirmations">
                  <h3>Uploaded during this session</h3>
                  <ul>
                    {uploadedDocuments.map((document) => {
                      const reviewReason = document.reviewReason?.trim()
                      const statusLabel = getDocumentStatusLabel(document.status)

                      return (
                        <li
                          className="kyc-upload-confirmation"
                          key={document.id}
                        >
                          <div className="kyc-upload-confirmation__header">
                            <div>
                              <strong>{document.fileName}</strong>
                              <span>
                                {getDocumentTypeLabel(document.documentType)}
                              </span>
                            </div>
                            <span
                              className={`kyc-upload-confirmation__status kyc-upload-confirmation__status--${statusLabel.toLowerCase().replace(/ /g, '-')}`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                          <dl>
                            <div>
                              <dt>File size</dt>
                              <dd>{formatFileSize(document.fileSize)}</dd>
                            </div>
                            <div>
                              <dt>Uploaded</dt>
                              <dd>
                                <time dateTime={document.uploadedAt}>
                                  {formatDateTime(document.uploadedAt)}
                                </time>
                              </dd>
                            </div>
                            {reviewReason && (
                              <div className="kyc-upload-confirmation__reason">
                                <dt>Review reason</dt>
                                <dd>{reviewReason}</dd>
                              </div>
                            )}
                          </dl>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default CustomerApplicationDetails
