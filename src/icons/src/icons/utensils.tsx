import { createIcon } from "../create-icon"

/** Refeição */
export const UtensilsIcon = createIcon("UtensilsIcon", () => (
  <>
    <circle cx="12" cy="12" r="8.5" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <rect x="7.2" y="5.5" width="2.2" height="13" rx="1.1" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <path d="M14.2 5.5c2 0 3.3 1.7 3.3 4.2 0 1.8-.6 3.1-1.4 3.6V17.4a1.1 1.1 0 0 1-2.2 0V6.6a1.1 1.1 0 0 1 .3-1.1z" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default UtensilsIcon
