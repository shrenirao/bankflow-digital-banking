export interface ProductResponse {
  id: string
  name: string
  productType: string
  description: string
}

export interface ApplicationResponse {
  id: string
  applicationNumber: string
  productName: string
  status: number
  submittedAt: string
  decisionReason: string | null
}

export interface ApplicationHistoryResponse {
  previousStatus: number | null
  newStatus: number
  reason: string
  changedAt: string
}

export type KycDocumentType = 0 | 1 | 2 | 3 | 4

export interface DocumentResponse {
  id: string
  applicationId: string
  fileName: string
  documentType: number
  status: number
  fileSize: number
  uploadedAt: string
  reviewReason: string | null
}

export interface TicketResponse {
  id: string
  ticketNumber: string
  subject: string
  description: string
  status: number
  priority: number
  createdAt: string
  assignedAgentId: string | null
}

export interface CreateTicketRequest {
  subject: string
  description: string
}

export interface UpdateTicketRequest {
  status: number
  priority: number
}

export interface TicketAIAnalysisResponse {
  summary: string
  sentiment: string
  suggestedResponse: string
  nextBestAction: string
}

export interface AnalyzeTicketResponse {
  message: string
  analysis: TicketAIAnalysisResponse
}

export const ApplicationStatusCode = {
  Draft: 0,
  Submitted: 1,
  UnderReview: 2,
  DocumentsRequired: 3,
  Approved: 4,
  Rejected: 5,
} as const

export type ApplicationStatusCode =
  (typeof ApplicationStatusCode)[keyof typeof ApplicationStatusCode]

export const KycDocumentTypeCode = {
  Aadhaar: 0,
  PAN: 1,
  AddressProof: 2,
  IncomeProof: 3,
  Other: 4,
} as const

export type KycDocumentTypeCode =
  (typeof KycDocumentTypeCode)[keyof typeof KycDocumentTypeCode]

export const KycDocumentStatusCode = {
  Pending: 0,
  Verified: 1,
  Rejected: 2,
} as const

export type KycDocumentStatusCode =
  (typeof KycDocumentStatusCode)[keyof typeof KycDocumentStatusCode]

export type ApplicationReviewDecision =
  | typeof ApplicationStatusCode.DocumentsRequired
  | typeof ApplicationStatusCode.Approved
  | typeof ApplicationStatusCode.Rejected

export type DocumentReviewDecision =
  | typeof KycDocumentStatusCode.Verified
  | typeof KycDocumentStatusCode.Rejected

export interface ReviewApplicationRequest {
  newStatus: ApplicationReviewDecision
  reason: string
}

export interface ReviewDocumentRequest {
  status: DocumentReviewDecision
  reason: string
}

export class ApiError extends Error {
  readonly status: number

  constructor(
    status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL?.trim() || '/api'
).replace(/\/+$/, '')

export function isValidGuid(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getAuthorizationHeader(token: string) {
  if (!token.trim()) {
    throw new Error('Your session is unavailable. Please sign in again.')
  }

  return { Authorization: `Bearer ${token}` }
}

async function requestJson(
  path: string,
  init?: RequestInit,
): Promise<unknown> {
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}${path}`, init)
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Could not reach the BankFlow API. Check that the backend is running and the API URL is configured.',
      )
    }

    throw error
  }

  const responseText = await response.text()
  let payload: unknown

  try {
    payload = responseText ? JSON.parse(responseText) : null
  } catch {
    if (response.ok) {
      throw new Error('The BankFlow API returned an invalid response.')
    }

    throw new ApiError(
      response.status,
      `The BankFlow API returned HTTP ${response.status}.`,
    )
  }

  if (!response.ok) {
    const message = isRecord(payload) ? payload.message : null
    const errorMessage =
      typeof message === 'string' && message.trim()
        ? message
        : `The BankFlow API returned HTTP ${response.status}.`
    throw new ApiError(response.status, errorMessage)
  }

  return payload
}

function isProductResponse(value: unknown): value is ProductResponse {
  return (
    isRecord(value) &&
    isValidGuid(value.id) &&
    typeof value.name === 'string' &&
    typeof value.productType === 'string' &&
    typeof value.description === 'string'
  )
}

function isApplicationResponse(value: unknown): value is ApplicationResponse {
  return (
    isRecord(value) &&
    isValidGuid(value.id) &&
    typeof value.applicationNumber === 'string' &&
    typeof value.productName === 'string' &&
    typeof value.status === 'number' &&
    Number.isInteger(value.status) &&
    typeof value.submittedAt === 'string' &&
    !Number.isNaN(Date.parse(value.submittedAt)) &&
    (value.decisionReason === null ||
      typeof value.decisionReason === 'string')
  )
}

function isApplicationHistoryResponse(
  value: unknown,
): value is ApplicationHistoryResponse {
  return (
    isRecord(value) &&
    (value.previousStatus === null ||
      (typeof value.previousStatus === 'number' &&
        Number.isInteger(value.previousStatus))) &&
    typeof value.newStatus === 'number' &&
    Number.isInteger(value.newStatus) &&
    typeof value.reason === 'string' &&
    typeof value.changedAt === 'string' &&
    !Number.isNaN(Date.parse(value.changedAt))
  )
}

function isDocumentResponse(value: unknown): value is DocumentResponse {
  return (
    isRecord(value) &&
    isValidGuid(value.id) &&
    isValidGuid(value.applicationId) &&
    typeof value.fileName === 'string' &&
    typeof value.documentType === 'number' &&
    Number.isInteger(value.documentType) &&
    typeof value.status === 'number' &&
    Number.isInteger(value.status) &&
    typeof value.fileSize === 'number' &&
    Number.isSafeInteger(value.fileSize) &&
    value.fileSize >= 0 &&
    typeof value.uploadedAt === 'string' &&
    !Number.isNaN(Date.parse(value.uploadedAt)) &&
    (value.reviewReason === null || typeof value.reviewReason === 'string')
  )
}

function isTicketResponse(value: unknown): value is TicketResponse {
  return (
    isRecord(value) &&
    isValidGuid(value.id) &&
    typeof value.ticketNumber === 'string' &&
    typeof value.subject === 'string' &&
    typeof value.description === 'string' &&
    typeof value.status === 'number' &&
    Number.isInteger(value.status) &&
    typeof value.priority === 'number' &&
    Number.isInteger(value.priority) &&
    typeof value.createdAt === 'string' &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    (value.assignedAgentId === null || isValidGuid(value.assignedAgentId))
  )
}

function isTicketAIAnalysisResponse(
  value: unknown,
): value is TicketAIAnalysisResponse {
  return (
    isRecord(value) &&
    typeof value.summary === 'string' &&
    typeof value.sentiment === 'string' &&
    typeof value.suggestedResponse === 'string' &&
    typeof value.nextBestAction === 'string'
  )
}

function isAnalyzeTicketResponse(
  value: unknown,
): value is AnalyzeTicketResponse {
  return (
    isRecord(value) &&
    typeof value.message === 'string' &&
    isTicketAIAnalysisResponse(value.analysis)
  )
}

export async function getProducts(): Promise<ProductResponse[]> {
  const payload = await requestJson('/Products')

  if (!Array.isArray(payload) || !payload.every(isProductResponse)) {
    throw new Error('The BankFlow API returned invalid product data.')
  }

  return payload
}

export async function getMyTickets(token: string): Promise<TicketResponse[]> {
  const payload = await requestJson('/tickets/my', {
    headers: getAuthorizationHeader(token),
  })

  if (!Array.isArray(payload) || !payload.every(isTicketResponse)) {
    throw new Error('The BankFlow API returned invalid ticket data.')
  }

  return payload
}

export async function createTicket(
  token: string,
  request: CreateTicketRequest,
): Promise<TicketResponse> {
  const payload = await requestJson('/tickets', {
    method: 'POST',
    headers: {
      ...getAuthorizationHeader(token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })

  if (!isTicketResponse(payload)) {
    throw new Error('The BankFlow API returned invalid ticket data.')
  }

  return payload
}

export async function getAgentTickets(
  token: string,
): Promise<TicketResponse[]> {
  const payload = await requestJson('/agent/tickets', {
    headers: getAuthorizationHeader(token),
  })

  if (!Array.isArray(payload) || !payload.every(isTicketResponse)) {
    throw new Error('The BankFlow API returned invalid ticket data.')
  }

  return payload
}

export async function updateAgentTicket(
  token: string,
  ticketId: string,
  request: UpdateTicketRequest,
): Promise<TicketResponse> {
  if (!isValidGuid(ticketId)) {
    throw new Error('The ticket link is invalid.')
  }

  if (
    !Number.isInteger(request.status) ||
    request.status < 0 ||
    request.status > 3 ||
    !Number.isInteger(request.priority) ||
    request.priority < 0 ||
    request.priority > 3
  ) {
    throw new Error('Choose a valid ticket status and priority.')
  }

  const payload = await requestJson(
    `/agent/tickets/${encodeURIComponent(ticketId)}`,
    {
      method: 'PATCH',
      headers: {
        ...getAuthorizationHeader(token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    },
  )

  if (!isTicketResponse(payload)) {
    throw new Error('The BankFlow API returned invalid ticket data.')
  }

  return payload
}

export async function analyzeAgentTicket(
  token: string,
  ticketId: string,
): Promise<AnalyzeTicketResponse> {
  if (!isValidGuid(ticketId)) {
    throw new Error('The ticket link is invalid.')
  }

  const payload = await requestJson(
    `/agent/ai/tickets/${encodeURIComponent(ticketId)}/analyze`,
    {
      method: 'POST',
      headers: getAuthorizationHeader(token),
    },
  )

  if (!isAnalyzeTicketResponse(payload)) {
    throw new Error('The BankFlow API returned invalid ticket analysis.')
  }

  return payload
}

export async function getAdminApplications(
  token: string,
): Promise<ApplicationResponse[]> {
  const payload = await requestJson('/admin/applications', {
    headers: getAuthorizationHeader(token),
  })

  if (!Array.isArray(payload) || !payload.every(isApplicationResponse)) {
    throw new Error('The BankFlow API returned invalid application data.')
  }

  return payload
}

export async function reviewAdminApplication(
  token: string,
  applicationId: string,
  request: ReviewApplicationRequest,
): Promise<ApplicationResponse> {
  if (!isValidGuid(applicationId)) {
    throw new Error('The application link is invalid.')
  }

  if (
    ![
      ApplicationStatusCode.DocumentsRequired,
      ApplicationStatusCode.Approved,
      ApplicationStatusCode.Rejected,
    ].includes(request.newStatus)
  ) {
    throw new Error('Choose a supported application review decision.')
  }

  const reasonLength = request.reason.trim().length
  if (reasonLength < 5 || reasonLength > 500) {
    throw new Error('Review reason must be between 5 and 500 characters.')
  }

  const payload = await requestJson(
    `/admin/applications/${encodeURIComponent(applicationId)}/review`,
    {
      method: 'PATCH',
      headers: {
        ...getAuthorizationHeader(token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    },
  )

  if (!isApplicationResponse(payload)) {
    throw new Error('The BankFlow API returned invalid application data.')
  }

  return payload
}

export async function getAdminDocuments(
  token: string,
): Promise<DocumentResponse[]> {
  const payload = await requestJson('/admin/documents', {
    headers: getAuthorizationHeader(token),
  })

  if (!Array.isArray(payload) || !payload.every(isDocumentResponse)) {
    throw new Error('The BankFlow API returned invalid document data.')
  }

  return payload
}

export async function getAdminDocumentFile(
  token: string,
  documentId: string,
): Promise<Blob> {
  if (!isValidGuid(documentId)) {
    throw new Error('The document link is invalid.')
  }

  let response: Response

  try {
    response = await fetch(
      `${apiBaseUrl}/admin/documents/${encodeURIComponent(documentId)}/file`,
      {
        headers: getAuthorizationHeader(token),
      },
    )
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Could not reach the BankFlow API. Check that the backend is running.',
      )
    }

    throw error
  }

  if (!response.ok) {
    let message = `The BankFlow API returned HTTP ${response.status}.`

    try {
      const payload: unknown = await response.json()

      if (isRecord(payload) && typeof payload.message === 'string') {
        message = payload.message
      }
    } catch {
      // Keep the default error message.
    }

    throw new ApiError(response.status, message)
  }

  return response.blob()
}


export async function reviewAdminDocument(
  token: string,
  documentId: string,
  request: ReviewDocumentRequest,
): Promise<DocumentResponse> {
  if (!isValidGuid(documentId)) {
    throw new Error('The document link is invalid.')
  }

  if (
    request.status !== KycDocumentStatusCode.Verified &&
    request.status !== KycDocumentStatusCode.Rejected
  ) {
    throw new Error('Choose a supported document review decision.')
  }

  const reasonLength = request.reason.trim().length
  if (reasonLength < 5 || reasonLength > 500) {
    throw new Error('Review reason must be between 5 and 500 characters.')
  }

  const payload = await requestJson(
    `/admin/documents/${encodeURIComponent(documentId)}/review`,
    {
      method: 'PATCH',
      headers: {
        ...getAuthorizationHeader(token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    },
  )

  if (!isDocumentResponse(payload)) {
    throw new Error('The BankFlow API returned invalid document data.')
  }

  return payload
}

export async function getMyApplications(
  token: string,
): Promise<ApplicationResponse[]> {
  const payload = await requestJson('/Applications/my', {
    headers: getAuthorizationHeader(token),
  })

  if (!Array.isArray(payload) || !payload.every(isApplicationResponse)) {
    throw new Error('The BankFlow API returned invalid application data.')
  }

  return payload
}

export async function createApplication(
  token: string,
  productId: string,
): Promise<ApplicationResponse> {
  if (!isValidGuid(productId)) {
    throw new Error('Choose a valid banking product before applying.')
  }

  const payload = await requestJson('/Applications', {
    method: 'POST',
    headers: {
      ...getAuthorizationHeader(token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ productId }),
  })

  if (!isApplicationResponse(payload)) {
    throw new Error('The BankFlow API returned invalid application data.')
  }

  return payload
}

export async function getApplicationDetails(
  token: string,
  applicationId: string,
): Promise<ApplicationResponse> {
  if (!isValidGuid(applicationId)) {
    throw new Error('The application link is invalid.')
  }

  const payload = await requestJson(
    `/Applications/${encodeURIComponent(applicationId)}`,
    { headers: getAuthorizationHeader(token) },
  )

  if (!isApplicationResponse(payload)) {
    throw new Error('The BankFlow API returned invalid application data.')
  }

  return payload
}

export async function getApplicationHistory(
  token: string,
  applicationId: string,
): Promise<ApplicationHistoryResponse[]> {
  if (!isValidGuid(applicationId)) {
    throw new Error('The application link is invalid.')
  }

  const payload = await requestJson(
    `/Applications/${encodeURIComponent(applicationId)}/history`,
    { headers: getAuthorizationHeader(token) },
  )

  if (
    !Array.isArray(payload) ||
    !payload.every(isApplicationHistoryResponse)
  ) {
    throw new Error('The BankFlow API returned invalid application history.')
  }

  return payload
}

export async function uploadApplicationDocument(
  token: string,
  applicationId: string,
  file: File,
  documentType: KycDocumentType,
): Promise<DocumentResponse> {
  if (!isValidGuid(applicationId)) {
    throw new Error('The application link is invalid.')
  }

  const formData = new FormData()
  formData.append('File', file, file.name)
  formData.append('DocumentType', String(documentType))

  const payload = await requestJson(
    `/applications/${encodeURIComponent(applicationId)}/documents`,
    {
      method: 'POST',
      headers: getAuthorizationHeader(token),
      body: formData,
    },
  )

  if (!isDocumentResponse(payload)) {
    throw new Error('The BankFlow API returned invalid document data.')
  }

  return payload
}
