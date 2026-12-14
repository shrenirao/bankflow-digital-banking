import { useState, type FormEvent } from 'react'
import {
  KycDocumentStatusCode,
  KycDocumentTypeCode,
  type DocumentResponse,
  type DocumentReviewDecision,
} from '../services/dashboardApi'

const reviewDecisions: {
  value: DocumentReviewDecision
  label: string
}[] = [
  { value: KycDocumentStatusCode.Verified, label: 'Verified' },
  { value: KycDocumentStatusCode.Rejected, label: 'Rejected' },
]

interface ReviewFeedback {
  type: 'success' | 'error'
  message: string
}

interface AdminDocumentReviewCardProps {
  document: DocumentResponse
  isReviewing: boolean
  isAnyReviewing: boolean
  feedback: ReviewFeedback | null
  isPreviewing: boolean
  onPreview: (document: DocumentResponse) => void
  onReview: (
    document: DocumentResponse,
    status: DocumentReviewDecision,
    reason: string,
  ) => Promise<void>
}

function getDocumentTypeLabel(type: number) {
  switch (type) {
    case KycDocumentTypeCode.Aadhaar:
      return 'Aadhaar'
    case KycDocumentTypeCode.PAN:
      return 'PAN'
    case KycDocumentTypeCode.AddressProof:
      return 'Address proof'
    case KycDocumentTypeCode.IncomeProof:
      return 'Income proof'
    case KycDocumentTypeCode.Other:
      return 'Other'
    default:
      return 'Type unavailable'
  }
}

function getDocumentStatus(status: number) {
  switch (status) {
    case KycDocumentStatusCode.Pending:
      return { label: 'Pending', className: 'pending' }
    case KycDocumentStatusCode.Verified:
      return { label: 'Verified', className: 'verified' }
    case KycDocumentStatusCode.Rejected:
      return { label: 'Rejected', className: 'rejected' }
    default:
      return { label: 'Status unavailable', className: 'unknown' }
  }
}

function formatFileSize(fileSize: number) {
  if (fileSize < 1024) {
    return `${fileSize} bytes`
  }

  return `${(fileSize / (1024 * 1024)).toFixed(2)} MiB`
}

function formatUploadedAt(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function AdminDocumentReviewCard({
  document,
  isReviewing,
  isAnyReviewing,
  feedback,
  isPreviewing,
  onPreview,
  onReview,
}: AdminDocumentReviewCardProps) {
  const [decision, setDecision] = useState<DocumentReviewDecision | ''>('')
  const [reason, setReason] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const canReview = document.status === KycDocumentStatusCode.Pending
  const reviewReason = document.reviewReason?.trim()
  const status = getDocumentStatus(document.status)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!decision) {
      setValidationError('Choose a review decision.')
      return
    }

    const trimmedReason = reason.trim()
    if (trimmedReason.length < 5 || trimmedReason.length > 500) {
      setValidationError('Reason must be between 5 and 500 characters.')
      return
    }

    const decisionLabel =
      reviewDecisions.find((option) => option.value === decision)?.label ??
      'selected decision'

    if (
      !window.confirm(
        `Confirm ${decisionLabel.toLowerCase()} for document ${document.fileName}?`,
      )
    ) {
      return
    }

    setValidationError(null)
    await onReview(document, decision, trimmedReason)
  }

  return (
    <article className="admin-record-card">
      <header className="admin-record-card__header">
        <div className="admin-record-card__title">
          <span className="admin-record-card__reference">
            {getDocumentTypeLabel(document.documentType)}
          </span>
          <h3>{document.fileName}</h3>
        </div>
        <span
          className={`admin-document-status admin-document-status--${status.className}`}
        >
          {status.label}
        </span>
      </header>

      <dl className="admin-record-card__metadata admin-record-card__metadata--document">
        <div>
          <dt>Application ID</dt>
          <dd className="admin-record-card__id">{document.applicationId}</dd>
        </div>
        <div>
          <dt>File size</dt>
          <dd>{formatFileSize(document.fileSize)}</dd>
        </div>
        <div>
          <dt>Uploaded</dt>
          <dd>
            <time dateTime={document.uploadedAt}>
              {formatUploadedAt(document.uploadedAt)}
            </time>
          </dd>
        </div>
      </dl>
      <div className="admin-document-preview">
        <button
          className="admin-document-preview__button"
          type="button"
          disabled={isPreviewing}
          onClick={() => onPreview(document)}
        >
          {isPreviewing ? 'Loading document...' : 'Preview document'}
        </button>
      </div>

      {reviewReason && (
        <div className="admin-record-card__reason">
          <strong>Existing review reason</strong>
          <p>{reviewReason}</p>
        </div>
      )}

      {feedback && (
        <p
          className={`admin-review-feedback admin-review-feedback--${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.message}
        </p>
      )}

      {canReview ? (
        <form
          className="admin-review-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <label>
            <span>Review decision</span>
            <select
              disabled={isAnyReviewing}
              value={decision}
              onChange={(event) => {
                const nextDecision = reviewDecisions.find(
                  (option) => String(option.value) === event.currentTarget.value,
                )
                setDecision(nextDecision?.value ?? '')
                setValidationError(null)
              }}
            >
              <option value="">Select a decision</option>
              {reviewDecisions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Review reason</span>
            <textarea
              disabled={isAnyReviewing}
              maxLength={500}
              rows={3}
              value={reason}
              aria-describedby={`document-reason-count-${document.id}`}
              onChange={(event) => {
                setReason(event.currentTarget.value)
                setValidationError(null)
              }}
            />
            <span
              className="admin-review-form__character-count"
              id={`document-reason-count-${document.id}`}
            >
              {reason.length}/500 · 5–500 characters required
            </span>
          </label>
          {validationError && (
            <p className="admin-review-feedback admin-review-feedback--error" role="alert">
              {validationError}
            </p>
          )}
          <button
            className="admin-review-form__submit"
            disabled={isAnyReviewing}
            type="submit"
          >
            {isReviewing ? 'Submitting review…' : 'Submit review'}
          </button>
        </form>
      ) : (
        <p className="admin-record-card__no-action">
          This document is not pending review.
        </p>
      )}
    </article>
  )
}

export default AdminDocumentReviewCard
