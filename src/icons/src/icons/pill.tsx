import { createIcon } from "../create-icon"

/** Medicação */
export const PillIcon = createIcon("PillIcon", () => (
  <>
    <rect x="3" y="7" width="18" height="10" rx="5" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <path d="M8 7h4v10H8a5 5 0 0 1 0-10z" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <rect x="14.2" y="10.5" width="3.6" height="3" rx="1.5" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default PillIcon
