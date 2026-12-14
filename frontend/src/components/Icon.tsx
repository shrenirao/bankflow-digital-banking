import type { ReactNode } from 'react'

export type IconName =
  | 'dashboard'
  | 'products'
  | 'applications'
  | 'documents'
  | 'notifications'
  | 'support'
  | 'logout'
  | 'menu'
  | 'close'
  | 'arrow-right'
  | 'savings'
  | 'loan'
  | 'total'
  | 'review'
  | 'approved'
  | 'pending'
  | 'calendar'
  | 'sparkle'
  | 'check'
  | 'inbox'
  | 'mail'
  | 'lock'
  | 'user'

interface IconProps {
  name: IconName
  size?: number
  strokeWidth?: number
}

const iconArtwork: Record<IconName, ReactNode> = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  products: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="2.5" />
      <path d="M3 9h18M7 15h4" />
    </>
  ),
  applications: (
    <>
      <path d="M14 2.8H6.5A2.5 2.5 0 0 0 4 5.3v13.4a2.5 2.5 0 0 0 2.5 2.5h11a2.5 2.5 0 0 0 2.5-2.5V9.3Z" />
      <path d="M14 2.8v6.5h6M8 13h8M8 17h8" />
    </>
  ),
  documents: (
    <>
      <path d="M7 3.5h7l4 4v13H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
      <path d="M14 3.5v4h4M8.5 12h7M8.5 16h7" />
    </>
  ),
  notifications: (
    <>
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
    </>
  ),
  support: (
    <>
      <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
      <path d="M4 12H3v5h4v-5H4ZM20 12h1v5h-4v-5h3ZM17 19a4 4 0 0 1-4 2h-1" />
    </>
  ),
  logout: (
    <>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  'arrow-right': <path d="M5 12h14m-6-6 6 6-6 6" />,
  savings: (
    <>
      <path d="M4 10.5 12 4l8 6.5M6 9v10h12V9M9 19v-6h6v6" />
      <path d="M3 21h18" />
    </>
  ),
  loan: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3 10h18M7 15h4" />
    </>
  ),
  total: (
    <>
      <path d="M4 19V5M4 19h17" />
      <path d="m7 15 4-4 3 2 6-7" />
    </>
  ),
  review: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  approved: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8 12 2.5 2.5L16 9" />
    </>
  ),
  pending: (
    <>
      <path d="M7 3.5h10M7 20.5h10M8 3.5c0 4.5 4 4.5 4 8.5s-4 4-4 8.5m8-17c0 4.5-4 4.5-4 8.5s4 4 4 8.5" />
      <path d="M10 12h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M7.5 3v4M16.5 3v4M3.5 10h17" />
    </>
  ),
  sparkle: (
    <>
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  inbox: (
    <>
      <path d="M4 4h16l2 11v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4L4 4Z" />
      <path d="M2 15h5l2 3h6l2-3h5" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
}

function Icon({ name, size = 20, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconArtwork[name]}
    </svg>
  )
}

export default Icon
