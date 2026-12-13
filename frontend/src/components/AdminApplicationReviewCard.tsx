import { useState, type FormEvent } from 'react'
import ApplicationStatusBadge from './ApplicationStatusBadge'
import {
  ApplicationStatusCode,
  type ApplicationResponse,
  type ApplicationReviewDecision,
} from '../services/dashboardApi'
import { getApplicationStatusLabel } from '../services/dashboardData'

const reviewDecisions: {
  value: ApplicationReviewDecision
  label: string
}[] = [
  {
    value: ApplicationStatusCode.DocumentsRequired,
    label: 'Documents required',
  },
  { value: ApplicationStatusCode.Approved, label: 'Approved' },
  { value: ApplicationStatusCode.Rejected, label: 'Rejected' },
]

interface ReviewFeedback {
  type: 'success' | 'error'
  message: string
}

interface AdminApplicationReviewCardProps {
  application: ApplicationResponse
  isReviewing: boolean
  isAnyReviewing: boolean
  feedback: ReviewFeedback | null
  onReview: (
    application: ApplicationResponse,
    newStatus: ApplicationReviewDecision,
    reason: string,
  ) => Promise<void>
}

function formatSubmittedAt(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function AdminApplicationReviewCard({
  application,
  isReviewing,
  isAnyReviewing,
  feedback,
  onReview,
}: AdminApplicationReviewCardProps) {
  const [decision, setDecision] = useState<ApplicationReviewDecision | ''>('')
  const [reason, setReason] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const canReview =
    application.status === ApplicationStatusCode.Submitted ||
    application.status === ApplicationStatusCode.UnderReview
  const decisionReason = application.decisionReason?.trim()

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
        `Confirm ${decisionLabel.toLowerCase()} for application ${application.applicationNumber}?`,
      )
    ) {
      return
    }

    setValidationError(null)
    await onReview(application, decision, trimmedReason)
  }

  return (
    <article className="admin-record-card">
      <header className="admin-record-card__header">
        <div className="admin-record-card__title">
          <span className="admin-record-card__reference">
            {application.applicationNumber}
          </span>
          <h3>{application.productName}</h3>
        </div>
        <ApplicationStatusBadge
          status={getApplicationStatusLabel(application.status)}
        />
      </header>

      <dl className="admin-record-card__metadata">
        <div>
          <dt>Submitted</dt>
          <dd>
            <time dateTime={application.submittedAt}>
              {formatSubmittedAt(application.submittedAt)}
            </time>
          </dd>
        </div>
        <div>
          <dt>Application ID</dt>
          <dd className="admin-record-card__id">{application.id}</dd>
        </div>
      </dl>

      {decisionReason && (
        <div className="admin-record-card__reason">
          <strong>Existing decision reason</strong>
          <p>{decisionReason}</p>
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
              aria-describedby={`application-reason-count-${application.id}`}
              onChange={(event) => {
                setReason(event.currentTarget.value)
                setValidationError(null)
              }}
            />
            <span
              className="admin-review-form__character-count"
              id={`application-reason-count-${application.id}`}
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
          This application is not in a reviewable status.
        </p>
      )}
    </article>
  )
}

export default AdminApplicationReviewCard
