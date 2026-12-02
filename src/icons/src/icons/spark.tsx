import { createIcon } from "../create-icon"

/** Interesse / Lazer */
export const SparkIcon = createIcon("SparkIcon", () => (
  <>
    <circle cx="12" cy="12" r="8.5" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <path d="M12 5.2l1.9 4.9 4.9 1.9-4.9 1.9L12 18.8l-1.9-4.9L5.2 12l4.9-1.9z" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default SparkIcon
