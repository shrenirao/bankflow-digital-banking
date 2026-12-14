import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { useAuth } from '../context/useAuth'
import {
  analyzeAgentTicket,
  ApiError,
  getAgentTickets,
  updateAgentTicket,
  type AnalyzeTicketResponse,
  type TicketResponse,
} from '../services/dashboardApi'
import './AgentDashboard.css'

const ticketStatuses = [
  { value: 0, label: 'Open' },
  { value: 1, label: 'In progress' },
  { value: 2, label: 'Resolved' },
  { value: 3, label: 'Closed' },
]

const ticketPriorities = [
  { value: 0, label: 'Low' },
  { value: 1, label: 'Medium' },
  { value: 2, label: 'High' },
  { value: 3, label: 'Urgent' },
]

type TicketDraft = {
  status: string
  priority: string
}

type TicketFeedback = {
  ticketId: string
  type: 'success' | 'error'
  message: string
}

function getErrorMessage(error: unknown, action: 'tickets' | 'update' | 'ai') {
  if (!(error instanceof ApiError)) {
    return error instanceof Error
      ? error.message
      : 'An unexpected error occurred. Please try again.'
  }

  switch (error.status) {
    case 401:
      return `Your session is no longer authorized. Please sign in again. ${error.message}`
    case 403:
      return `You do not have permission to perform this action on that ticket. ${error.message}`
    case 404:
      return `The ticket could not be found. Refresh the list and try again. ${error.message}`
    case 502:
      return action === 'ai'
        ? `The AI analysis service is unavailable right now. Please try again. ${error.message}`
        : error.message
    default:
      return error.message
  }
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

function createTicketDrafts(tickets: TicketResponse[]) {
  return tickets.reduce<Record<string, TicketDraft>>((drafts, ticket) => {
    drafts[ticket.id] = {
      status: String(ticket.status),
      priority: String(ticket.priority),
    }
    return drafts
  }, {})
}

interface AgentTicketCardProps {
  ticket: TicketResponse
  loggedInAgentId: string | undefined
  draft: TicketDraft
  isUpdating: boolean
  isAnyUpdating: boolean
  isAnalyzing: boolean
  isAnyAnalyzing: boolean
  feedback: TicketFeedback | null
  analysis: AnalyzeTicketResponse | undefined
  analysisError: string | undefined
  onDraftChange: (ticketId: string, field: keyof TicketDraft, value: string) => void
  onUpdate: (ticket: TicketResponse, status: number, priority: number) => void
  onAnalyze: (ticket: TicketResponse) => void
}

function AgentTicketCard({
  ticket,
  loggedInAgentId,
  draft,
  isUpdating,
  isAnyUpdating,
  isAnalyzing,
  isAnyAnalyzing,
  feedback,
  analysis,
  analysisError,
  onDraftChange,
  onUpdate,
  onAnalyze,
}: AgentTicketCardProps) {
  const status = getTicketStatus(ticket.status)
  const priority = getTicketPriority(ticket.priority)
  const isUnassigned = ticket.assignedAgentId === null
  const isAssignedToAgent =
    loggedInAgentId !== undefined &&
    ticket.assignedAgentId === loggedInAgentId
  const canManage = isUnassigned || isAssignedToAgent
  const statusIsValid = ticketStatuses.some(
    (option) => String(option.value) === draft.status,
  )
  const priorityIsValid = ticketPriorities.some(
    (option) => String(option.value) === draft.priority,
  )
  const isSubmitDisabled =
    !statusIsValid ||
    !priorityIsValid ||
    isAnyUpdating ||
    isAnyAnalyzing

  return (
    <article className="agent-ticket">
      <div className="agent-ticket__header">
        <div className="agent-ticket__title">
          <span className="agent-ticket__number">{ticket.ticketNumber}</span>
          <h3>{ticket.subject}</h3>
        </div>
        <div className="agent-ticket__badges" aria-label="Ticket status and priority">
          <span
            className={`agent-ticket-badge agent-ticket-badge--status-${status.className}`}
          >
            {status.label}
          </span>
          <span
            className={`agent-ticket-badge agent-ticket-badge--priority-${priority.className}`}
          >
            {priority.label}
          </span>
        </div>
      </div>

      <p className="agent-ticket__description">{ticket.description}</p>

      <div className="agent-ticket__meta">
        <div>
          <span className="agent-ticket__meta-label">Created</span>
          <time dateTime={ticket.createdAt}>
            {formatCreatedAt(ticket.createdAt)}
          </time>
        </div>
        <div>
          <span className="agent-ticket__meta-label">Assignment</span>
          {isUnassigned ? (
            <strong className="agent-ticket__assignment agent-ticket__assignment--unassigned">
              Unassigned
            </strong>
          ) : isAssignedToAgent ? (
            <strong className="agent-ticket__assignment">
              Assigned to you
            </strong>
          ) : (
            <span className="agent-ticket__other-agent">
              Assigned to another agent
              <code>{ticket.assignedAgentId}</code>
            </span>
          )}
        </div>
      </div>

      {canManage && (
        <div className="agent-ticket__management">
          <div className="agent-ticket__selectors">
            <label>
              <span>Status</span>
              <select
                disabled={isAnyUpdating || isAnyAnalyzing}
                value={draft.status}
                onChange={(event) =>
                  onDraftChange(
                    ticket.id,
                    'status',
                    event.currentTarget.value,
                  )
                }
              >
                {!statusIsValid && (
                  <option value={draft.status}>
                    Unknown status ({ticket.status})
                  </option>
                )}
                {ticketStatuses.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Priority</span>
              <select
                disabled={isAnyUpdating || isAnyAnalyzing}
                value={draft.priority}
                onChange={(event) =>
                  onDraftChange(
                    ticket.id,
                    'priority',
                    event.currentTarget.value,
                  )
                }
              >
                {!priorityIsValid && (
                  <option value={draft.priority}>
                    Unknown priority ({ticket.priority})
                  </option>
                )}
                {ticketPriorities.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="agent-ticket__actions">
            <button
              className="agent-ticket__update"
              disabled={isSubmitDisabled}
              type="button"
              onClick={() =>
                onUpdate(ticket, Number(draft.status), Number(draft.priority))
              }
            >
              {isUpdating
                ? 'Updating…'
                : isUnassigned
                  ? 'Take Ownership & Update'
                  : 'Save Changes'}
            </button>
            {isAssignedToAgent && (
              <button
                className="agent-ticket__analyze"
                disabled={isAnyUpdating || isAnyAnalyzing}
                type="button"
                onClick={() => onAnalyze(ticket)}
              >
                {isAnalyzing ? 'Analyzing…' : 'Analyze with AI'}
              </button>
            )}
          </div>
        </div>
      )}

      {feedback?.ticketId === ticket.id && (
        <p
          className={`agent-ticket__feedback agent-ticket__feedback--${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.message}
        </p>
      )}

      {isAssignedToAgent && (
        <div className="agent-ticket__analysis">
          <p className="agent-ticket__analysis-note">
            AI analysis is not saved or sent to the customer. Review the
            suggestions and decide what to do.
          </p>
          {isAnalyzing && (
            <p className="agent-ticket__analysis-message" role="status">
              Analyzing ticket…
            </p>
          )}
          {analysisError && (
            <div className="agent-ticket__analysis-error" role="alert">
              <p>{analysisError}</p>
              <button
                disabled={isAnyUpdating || isAnyAnalyzing}
                type="button"
                onClick={() => onAnalyze(ticket)}
              >
                Try analysis again
              </button>
            </div>
          )}
          {analysis && (
            <section
              aria-label={`AI analysis for ${ticket.ticketNumber}`}
              className="agent-ticket__analysis-result"
            >
              <p className="agent-ticket__analysis-success" role="status">
                {analysis.message}
              </p>
              <dl>
                <div>
                  <dt>Summary</dt>
                  <dd>{analysis.analysis.summary}</dd>
                </div>
                <div>
                  <dt>Sentiment</dt>
                  <dd>{analysis.analysis.sentiment}</dd>
                </div>
                <div>
                  <dt>Suggested response</dt>
                  <dd>{analysis.analysis.suggestedResponse}</dd>
                </div>
                <div>
                  <dt>Next best action</dt>
                  <dd>{analysis.analysis.nextBestAction}</dd>
                </div>
              </dl>
            </section>
          )}
        </div>
      )}
    </article>
  )
}

function AgentDashboard() {
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()
  const [tickets, setTickets] = useState<TicketResponse[]>([])
  const [ticketDrafts, setTicketDrafts] = useState<
    Record<string, TicketDraft>
  >({})
  const [ticketsLoading, setTicketsLoading] = useState(true)
  const [ticketsError, setTicketsError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [updatingTicketId, setUpdatingTicketId] = useState<string | null>(null)
  const [analyzingTicketId, setAnalyzingTicketId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<TicketFeedback | null>(null)
  const [analyses, setAnalyses] = useState<
    Record<string, AnalyzeTicketResponse>
  >({})
  const [analysisErrors, setAnalysisErrors] = useState<Record<string, string>>(
    {},
  )
  const updateInProgress = useRef(false)
  const analysisInProgress = useRef(false)

  const refreshTickets = useCallback(async () => {
    setTicketsLoading(true)
    setTicketsError(null)

    if (!token) {
      setTicketsError('Your session is unavailable. Please sign in again.')
      setTicketsLoading(false)
      return
    }

    try {
      const result = await getAgentTickets(token)
      setTickets(result)
      setTicketDrafts(createTicketDrafts(result))
    } catch (error) {
      setTicketsError(getErrorMessage(error, 'tickets'))
    } finally {
      setTicketsLoading(false)
    }
  }, [token])

  useEffect(() => {
    void refreshTickets()
  }, [refreshTickets])

  const filteredTickets = useMemo(
    () =>
      tickets.filter(
        (ticket) =>
          (statusFilter === 'all' || ticket.status === Number(statusFilter)) &&
          (priorityFilter === 'all' ||
            ticket.priority === Number(priorityFilter)),
      ),
    [priorityFilter, statusFilter, tickets],
  )

  const unassignedCount = tickets.filter(
    (ticket) => ticket.assignedAgentId === null,
  ).length
  const assignedToMeCount = tickets.filter(
    (ticket) => ticket.assignedAgentId === user?.id,
  ).length

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  function updateDraft(
    ticketId: string,
    field: keyof TicketDraft,
    value: string,
  ) {
    setTicketDrafts((current) => ({
      ...current,
      [ticketId]: {
        ...current[ticketId],
        [field]: value,
      },
    }))
  }

  async function handleTicketUpdate(
    ticket: TicketResponse,
    status: number,
    priority: number,
  ) {
    if (
      updateInProgress.current ||
      analysisInProgress.current ||
      (ticket.assignedAgentId !== null &&
        ticket.assignedAgentId !== user?.id)
    ) {
      return
    }

    if (!token) {
      setFeedback({
        ticketId: ticket.id,
        type: 'error',
        message: 'Your session is unavailable. Please sign in again.',
      })
      return
    }

    updateInProgress.current = true
    setUpdatingTicketId(ticket.id)
    setFeedback(null)

    try {
      const updatedTicket = await updateAgentTicket(token, ticket.id, {
        status,
        priority,
      })
      setTickets((current) =>
        current.map((item) =>
          item.id === updatedTicket.id ? updatedTicket : item,
        ),
      )
      setTicketDrafts((current) => ({
        ...current,
        [updatedTicket.id]: {
          status: String(updatedTicket.status),
          priority: String(updatedTicket.priority),
        },
      }))
      setFeedback({
        ticketId: ticket.id,
        type: 'success',
        message: `${ticket.ticketNumber} was updated successfully.`,
      })
      await refreshTickets()
    } catch (error) {
      setFeedback({
        ticketId: ticket.id,
        type: 'error',
        message: getErrorMessage(error, 'update'),
      })
    } finally {
      updateInProgress.current = false
      setUpdatingTicketId(null)
    }
  }

  async function handleTicketAnalysis(ticket: TicketResponse) {
    if (
      analysisInProgress.current ||
      updateInProgress.current ||
      !user?.id ||
      ticket.assignedAgentId !== user.id
    ) {
      return
    }

    if (!token) {
      setAnalysisErrors((current) => ({
        ...current,
        [ticket.id]: 'Your session is unavailable. Please sign in again.',
      }))
      return
    }

    analysisInProgress.current = true
    setAnalyzingTicketId(ticket.id)
    setAnalyses((current) => {
      const next = { ...current }
      delete next[ticket.id]
      return next
    })
    setAnalysisErrors((current) => {
      const next = { ...current }
      delete next[ticket.id]
      return next
    })

    try {
      const result = await analyzeAgentTicket(token, ticket.id)
      setAnalyses((current) => ({ ...current, [ticket.id]: result }))
    } catch (error) {
      setAnalysisErrors((current) => ({
        ...current,
        [ticket.id]: getErrorMessage(error, 'ai'),
      }))
    } finally {
      analysisInProgress.current = false
      setAnalyzingTicketId(null)
    }
  }

  return (
    <div className="agent-dashboard">
      <header className="agent-dashboard__header">
        <Link className="agent-dashboard__brand" to="/">
          <span className="agent-dashboard__brand-mark">bf</span>
          bankflow
        </Link>
        <div className="agent-dashboard__user">
          <div>
            <strong>{user?.name ?? 'Agent'}</strong>
            <span>Agent workspace</span>
          </div>
          <button type="button" onClick={handleLogout}>
            <Icon name="logout" size={16} />
            Sign out
          </button>
        </div>
      </header>

      <main className="agent-dashboard__content">
        <section className="agent-dashboard__intro">
          <div>
            <span className="agent-dashboard__eyebrow">
              CUSTOMER SUPPORT
            </span>
            <h1>Agent Workspace</h1>
            <p>
              Review incoming tickets, manage assigned work, and use AI
              suggestions as support for your own decisions.
            </p>
          </div>
          <button
            className="agent-dashboard__refresh"
            disabled={ticketsLoading}
            type="button"
            onClick={() => void refreshTickets()}
          >
            <Icon name="applications" size={16} />
            {ticketsLoading ? 'Refreshing…' : 'Refresh tickets'}
          </button>
        </section>

        <section
          aria-label="Ticket assignment summary"
          className="agent-dashboard__stats"
        >
          <article>
            <span>All tickets</span>
            <strong>{tickets.length}</strong>
          </article>
          <article>
            <span>Unassigned</span>
            <strong>{unassignedCount}</strong>
          </article>
          <article>
            <span>Assigned to you</span>
            <strong>{assignedToMeCount}</strong>
          </article>
        </section>

        <section
          aria-labelledby="agent-tickets-heading"
          className="agent-dashboard__tickets"
        >
          <div className="agent-dashboard__tickets-header">
            <div>
              <span className="agent-dashboard__eyebrow">WORK QUEUE</span>
              <h2 id="agent-tickets-heading">Support tickets</h2>
            </div>
            <div className="agent-dashboard__filters">
              <label>
                <span>Status</span>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.currentTarget.value)}
                >
                  <option value="all">All statuses</option>
                  {ticketStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Priority</span>
                <select
                  value={priorityFilter}
                  onChange={(event) =>
                    setPriorityFilter(event.currentTarget.value)
                  }
                >
                  <option value="all">All priorities</option>
                  {ticketPriorities.map((priority) => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {ticketsError && (
            <div className="agent-dashboard__error" role="alert">
              <p>{ticketsError}</p>
              <button
                disabled={ticketsLoading}
                type="button"
                onClick={() => void refreshTickets()}
              >
                Try again
              </button>
            </div>
          )}

          {ticketsLoading && tickets.length === 0 && (
            <p className="agent-dashboard__message" role="status">
              Loading tickets…
            </p>
          )}

          {!ticketsLoading && !ticketsError && tickets.length === 0 && (
            <p className="agent-dashboard__message">
              There are no support tickets yet.
            </p>
          )}

          {!ticketsLoading &&
            !ticketsError &&
            tickets.length > 0 &&
            filteredTickets.length === 0 && (
              <p className="agent-dashboard__message">
                No tickets match the selected filters.
              </p>
            )}

          {ticketsLoading && tickets.length > 0 && (
            <p className="agent-dashboard__refreshing" role="status">
              Refreshing ticket data…
            </p>
          )}

          {filteredTickets.length > 0 && (
            <div className="agent-dashboard__ticket-list">
              {filteredTickets.map((ticket) => (
                <AgentTicketCard
                  analysis={analyses[ticket.id]}
                  analysisError={analysisErrors[ticket.id]}
                  draft={
                    ticketDrafts[ticket.id] ?? {
                      status: String(ticket.status),
                      priority: String(ticket.priority),
                    }
                  }
                  feedback={
                    feedback?.ticketId === ticket.id ? feedback : null
                  }
                  isAnalyzing={analyzingTicketId === ticket.id}
                  isAnyAnalyzing={analyzingTicketId !== null}
                  isAnyUpdating={updatingTicketId !== null}
                  isUpdating={updatingTicketId === ticket.id}
                  key={ticket.id}
                  loggedInAgentId={user?.id}
                  ticket={ticket}
                  onAnalyze={(selectedTicket) =>
                    void handleTicketAnalysis(selectedTicket)
                  }
                  onDraftChange={updateDraft}
                  onUpdate={(selectedTicket, status, priority) =>
                    void handleTicketUpdate(
                      selectedTicket,
                      status,
                      priority,
                    )
                  }
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default AgentDashboard
