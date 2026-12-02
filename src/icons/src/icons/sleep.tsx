import { createIcon } from "../create-icon"

/** Descanso / Sono */
export const SleepIcon = createIcon("SleepIcon", () => (
  <>
    <circle cx="12" cy="12" r="8.5" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <path d="M13.5 5.2a7 7 0 1 0 5.3 11.4 5.8 5.8 0 0 1-5.3-11.4z" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default SleepIcon
