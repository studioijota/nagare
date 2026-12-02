import { createIcon } from "../create-icon"

/** Tarefas domésticas */
export const BroomIcon = createIcon("BroomIcon", () => (
  <>
    <path d="M5 13.5h14l1.5 6.5a1.5 1.5 0 0 1-1.45 1.8H4.95A1.5 1.5 0 0 1 3.5 20z" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <rect x="10.6" y="2.5" width="2.8" height="10.5" rx="1.4" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <rect x="6" y="12.2" width="12" height="2.6" rx="1.3" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default BroomIcon
