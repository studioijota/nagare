import { createIcon } from "../create-icon"

/** Banho / Higiene */
export const ShowerIcon = createIcon("ShowerIcon", () => (
  <>
    <path d="M6 12.5a6 6 0 0 1 12 0z" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <rect x="10.8" y="3" width="2.4" height="4.2" rx="1.2" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <circle cx="8" cy="16.5" r="1.3" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <circle cx="12" cy="18.5" r="1.3" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <circle cx="16" cy="16.5" r="1.3" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default ShowerIcon
