import { createIcon } from "../create-icon"

/** Pausa sensorial */
export const LeafIcon = createIcon("LeafIcon", () => (
  <>
    <path d="M19.5 4.5C12 4.5 5.5 8.5 5.5 15.5c0 2 .9 3.6 2.5 4.2 6.8 0 11.5-5.2 11.5-15.2z" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <path d="M5 19.5c3.2-3.5 7.2-6.8 12-9.5" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--ic-detail, currentColor)", strokeOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default LeafIcon
