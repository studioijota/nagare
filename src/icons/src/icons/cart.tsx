import { createIcon } from "../create-icon"

/** Compras */
export const CartIcon = createIcon("CartIcon", () => (
  <>
    <path d="M6.5 7.5h13.8l-1.5 7.5H8z" stroke="none" style={{ fill: "var(--ic-body, currentColor)", fillOpacity: "var(--ic-body-opacity, 0.42)" }} />
    <path d="M3.5 5h2.4l2.2 10.2h10.2" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--ic-detail, currentColor)", strokeOpacity: "var(--ic-detail-opacity, 1)" }} />
    <circle cx="9.2" cy="19" r="1.7" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
    <circle cx="16.8" cy="19" r="1.7" stroke="none" style={{ fill: "var(--ic-detail, currentColor)", fillOpacity: "var(--ic-detail-opacity, 1)" }} />
  </>
))

export default CartIcon
