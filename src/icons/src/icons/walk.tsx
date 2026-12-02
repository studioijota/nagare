import { createIcon } from "../create-icon"

/** Caminhada */
export const WalkIcon = createIcon("WalkIcon", () => (
  <>
    <circle cx="13.5" cy="5" r="2.3" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <path d="M12.5 8.5l-1.5 5 3.5 2.5 1 4.5" fill="none" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--ic-detail, currentColor)", strokeOpacity: "var(--ic-detail-opacity, 1)" }} />
    <path d="M10.8 14l-3.8 6" fill="none" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--ic-detail, currentColor)", strokeOpacity: "var(--ic-detail-opacity, 1)" }} />
    <path d="M8.5 11l3.5-2.5 3.8 2" fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--ic-detail, currentColor)", strokeOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default WalkIcon
