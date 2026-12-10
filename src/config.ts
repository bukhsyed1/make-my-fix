/**
 * Owner settings. Nothing here is secret.
 * BUY_URL: where the Pro / Commercial buttons point (your MakerWorld listing or a checkout that
 * emails a key). Leave empty until it exists - the pricing page then says "coming soon".
 */
export const BUY_PRO_URL = '';
export const BUY_COMMERCIAL_URL = '';
/** True once either buy link is set. Until then the Pricing / Licence links stay out of the menu. */
export const SHOP_OPEN = Boolean(BUY_PRO_URL || BUY_COMMERCIAL_URL);
export const APP_VERSION = '1.0.0';
