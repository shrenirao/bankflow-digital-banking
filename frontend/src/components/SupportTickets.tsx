import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuth } from '../context/useAuth'
import {
  createTicket,
  getMyTickets,
  type TicketResponse,
} from '../services/dashboardApi'
import './SupportTickets.css'

const subjectMinimumLength = 5
const subjectMaximumLength = 200
const descriptionMinimumLength = 10
const descriptionMaximumLength = 2000

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred. Please try again.'
}

function getTicketStatus(status: number) {
  switch (status) {
    case 0:
      return { label: 'Open', className: 'open' }
    case 1:
      return { label: 'In progress', className: 'in-progress' }
    case 2:
      return { label: 'Resolved', className: 'resolved' }
    case 3:
      return { label: 'Closed', className: 'closed' }
    default:
      return { label: 'Status unavailable', className: 'unknown' }
  }
}

function getTicketPriority(priority: number) {
  switch (priority) {
    case 0:
      return { label: 'Low', className: 'low' }
    case 1:
      return { label: 'Medium', className: 'medium' }
    case 2:
      return { label: 'High', className: 'high' }
    case 3:
      return { label: 'Urgent', className: 'urgent' }
    default:
      return { label: 'Priority unavailable', className: 'unknown' }
  }
}

function formatCreatedAt(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function SupportTickets() {
  const { token } = useAuth()
  const [tickets, setTickets] = useState<TicketResponse[]>([])
  const [ticketsLoading, setTicketsLoading] = useState(true)
  const [ticketsError, setTicketsError] = useState<string | null>(null)
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null)
  const submissionInProgress = useRef(false)

  const refreshTickets = useCallback(async () => {
    setTicketsLoading(true)
    setTicketsError(null)

    if (!token) {
      setTicketsError('Your session is unavailable. Please sign in again.')
      setTicketsLoading(false)
      return
    }

    try {
      setTickets(await getMyTickets(token))
    } catch (error) {
      setTicketsError(getErrorMessage(error))
    } finally {
      setTicketsLoading(false)
    }
  }, [token])

  useEffect(() => {
    void refreshTickets()
  }, [refreshTickets])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submissionInProgress.current) {
      return
    }

    const trimmedSubject = subject.trim()
    const trimmedDescription = description.trim()

    if (
      trimmedSubject.length < subjectMinimumLength ||
      trimmedSubject.length > subjectMaximumLength
    ) {
      setFormError(
        `Subject must be between ${subjectMinimumLength} and ${subjectMaximumLength} characters.`,
      )
      setSubmitSuccess(null)
      return
    }

    if (
      trimmedDescription.length < descriptionMinimumLength ||
      trimmedDescription.length > descriptionMaximumLength
    ) {
      setFormError(
        `Description must be between ${descriptionMinimumLength} and ${descriptionMaximumLength} characters.`,
      )
      setSubmitSuccess(null)
      return
    }

    if (!token) {
      setFormError('Your session is unavailable. Please sign in again.')
      setSubmitSuccess(null)
      return
    }

    submissionInProgress.current = true
    setIsSubmitting(true)
    setFormError(null)
    setSubmitSuccess(null)

    try {
      const ticket = await createTicket(token, {
        subject: trimmedSubject,
        description: trimmedDescription,
      })
      setSubject('')
      setDescription('')
      setSubmitSuccess(`Ticket ${ticket.ticketNumber} was submitted.`)
      await refreshTickets()
    } catch (error) {
      setFormError(getErrorMessage(error))
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <section
      aria-labelledby="support-section-heading"
      className="support-section"
      id="support"
    >
      <div className="support-section__heading">
        <span className="section-eyebrow">CUSTOMER CARE</span>
        <h2 id="support-section-heading">Support</h2>
        <p>Send our team a message and keep track of your support tickets.</p>
      </div>

      <div className="support-section__grid">
        <article
          aria-labelledby="create-ticket-heading"
          className="support-card support-card--form"
        >
          <div className="support-card__heading">
            <h3 id="create-ticket-heading">Create a support ticket</h3>
            <p>Tell us what you need help with.</p>
          </div>

          <form
            className="support-ticket-form"
            noValidate
            onSubmit={handleSubmit}
          >
            <label className="support-ticket-form__field" htmlFor="ticket-subject">
              <span>Subject</span>
              <input
                autoComplete="off"
                disabled={isSubmitting}
                id="ticket-subject"
                maxLength={subjectMaximumLength}
                minLength={subjectMinimumLength}
                name="subject"
                required
                value={subject}
                aria-describedby="ticket-subject-hint"
                onChange={(event) => {
                  setSubject(event.currentTarget.value)
                  setFormError(null)
                  setSubmitSuccess(null)
                }}
              />
              <span className="support-ticket-form__hint" id="ticket-subject-hint">
                {subject.length}/{subjectMaximumLength} characters
              </span>
            </label>

            <label
              className="support-ticket-form__field"
              htmlFor="ticket-description"
            >
              <span>Description</span>
              <textarea
                disabled={isSubmitting}
                id="ticket-description"
                maxLength={descriptionMaximumLength}
                minLength={descriptionMinimumLength}
                name="description"
                required
                rows={5}
                value={description}
                aria-describedby="ticket-description-hint"
                onChange={(event) => {
                  setDescription(event.currentTarget.value)
                  setFormError(null)
                  setSubmitSuccess(null)
                }}
              />
              <span
                className="support-ticket-form__hint"
                id="ticket-description-hint"
              >
                {description.length}/{descriptionMaximumLength} characters
              </span>
            </label>

            {formError && (
              <p
                className="support-ticket-feedback support-ticket-feedback--error"
                role="alert"
              >
                {formError}
              </p>
            )}
            {submitSuccess && (
              <p
                className="support-ticket-feedback support-ticket-feedback--success"
                role="status"
              >
                {submitSuccess}
              </p>
            )}

            <button
              className="support-ticket-form__submit"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Submitting…' : 'Submit Ticket'}
            </button>
          </form>
        </article>

        <article
          aria-labelledby="my-support-tickets-heading"
          className="support-card support-card--tickets"
        >
          <div className="support-card__heading support-card__heading--tickets">
            <div>
              <h3 id="my-support-tickets-heading">My Support Tickets</h3>
              <p>Review your submitted requests and their latest status.</p>
            </div>
            <button
              aria-label="Refresh support tickets"
              className="support-ticket-list__refresh"
              disabled={ticketsLoading}
              type="button"
              onClick={() => void refreshTickets()}
            >
              {ticketsLoading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          {ticketsError && (
            <div className="support-ticket-list__error" role="alert">
              <p>{ticketsError}</p>
              <button type="button" onClick={() => void refreshTickets()}>
                Try again
              </button>
            </div>
          )}

          {ticketsLoading && tickets.length === 0 && (
            <p className="support-ticket-list__message" role="status">
              Loading your support tickets…
            </p>
          )}

          {!ticketsLoading && !ticketsError && tickets.length === 0 && (
            <p className="support-ticket-list__message">
              You haven’t submitted any support tickets yet.
            </p>
          )}

          {ticketsLoading && tickets.length > 0 && (
            <p className="support-ticket-list__refreshing" role="status">
              Refreshing your support tickets…
            </p>
          )}

          {tickets.length > 0 && (
            <ul className="support-ticket-list">
              {tickets.map((ticket) => {
                const status = getTicketStatus(ticket.status)
                const priority = getTicketPriority(ticket.priority)

                return (
                  <li className="support-ticket" key={ticket.id}>
                    <div className="support-ticket__main">
                      <span className="support-ticket__number">
                        {ticket.ticketNumber}
                      </span>
                      <h4>{ticket.subject}</h4>
                      <time
                        className="support-ticket__date"
                        dateTime={ticket.createdAt}
                      >
                        Created {formatCreatedAt(ticket.createdAt)}
                      </time>
                    </div>
                    <div
                      aria-label="Ticket status and priority"
                      className="support-ticket__badges"
                    >
                      <span
                        className={`support-ticket-badge support-ticket-badge--status-${status.className}`}
                      >
                        {status.label}
                      </span>
                      <span
                        className={`support-ticket-badge support-ticket-badge--priority-${priority.className}`}
                      >
                        {priority.label}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </article>
      </div>
    </section>
  )
}

export default SupportTickets
