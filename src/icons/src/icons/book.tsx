import { createIcon } from "../create-icon"

/** Estudo */
export const BookIcon = createIcon("BookIcon", () => (
  <>
    <rect x="4" y="3.5" width="16" height="17" rx="2.5" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <path d="M4 6a2.5 2.5 0 0 1 2.5-2.5H8v17H6.5A2.5 2.5 0 0 1 4 18z" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <rect x="10.5" y="7.5" width="6.5" height="2.2" rx="1.1" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <rect x="10.5" y="11.5" width="5" height="2.2" rx="1.1" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default BookIcon
