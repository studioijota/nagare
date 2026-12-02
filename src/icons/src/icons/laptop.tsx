import { createIcon } from "../create-icon"

/** Trabalho */
export const LaptopIcon = createIcon("LaptopIcon", () => (
  <>
    <rect x="4" y="4.5" width="16" height="11.5" rx="2.2" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <rect x="6.5" y="7" width="11" height="6.5" rx="1" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <rect x="2.4" y="17.4" width="19.2" height="2.4" rx="1.2" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default LaptopIcon
