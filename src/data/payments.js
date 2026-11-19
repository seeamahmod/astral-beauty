// Which payment methods are offered in which delivery country — pure data, shared by the
// checkout page and the /api/order function (so the server enforces the same rules).
//
// only:   offered only in these countries
// except: offered everywhere except these countries
// (neither = offered everywhere: the common methods)

const EU_SEPA = ['DE', 'FR', 'IT', 'ES', 'NL', 'IE']

export const PAYMENT_RULES = {
  // Common
  card: {},
  googlepay: {},
  bank: {},
  applepay: { except: ['BD', 'IN'] },
  paypal: { except: ['BD'] },
  cod: { only: ['BD', 'IN', 'AE', 'SA', 'MY'] },

  // Bangladesh
  bkash: { only: ['BD'] },
  nagad: { only: ['BD'] },
  rocket: { only: ['BD'] },
  upay: { only: ['BD'] },
  // India
  upi: { only: ['IN'] },
  paytm: { only: ['IN'] },
  phonepe: { only: ['IN'] },
  // United States
  venmo: { only: ['US'] },
  cashapp: { only: ['US'] },
  affirm: { only: ['US', 'CA'] },
  // Canada
  interac: { only: ['CA'] },
  // Australia & New Zealand
  eftpos: { only: ['AU'] },
  payid: { only: ['AU'] },
  afterpay: { only: ['AU', 'NZ', 'US', 'CA'] },
  // United Kingdom
  clearpay: { only: ['GB'] },
  // Europe
  klarna: { only: ['US', 'GB', 'DE', 'SE', 'NL', 'FR', 'IT', 'ES', 'IE'] },
  sepa: { only: EU_SEPA },
  ideal: { only: ['NL'] },
  cartesbancaires: { only: ['FR'] },
  satispay: { only: ['IT'] },
  bizum: { only: ['ES'] },
  swish: { only: ['SE'] },
  // Middle East
  mada: { only: ['SA'] },
  stcpay: { only: ['SA'] },
  tabby: { only: ['AE', 'SA'] },
  tamara: { only: ['AE', 'SA'] },
  // South-East Asia
  paynow: { only: ['SG'] },
  grabpay: { only: ['SG', 'MY'] },
  fpx: { only: ['MY'] },
  tng: { only: ['MY'] },
  // Japan
  jcb: { only: ['JP'] },
  paypay: { only: ['JP'] },
  konbini: { only: ['JP'] },
}

export const PAYMENT_IDS = Object.keys(PAYMENT_RULES)

/** True when `method` can be used for orders shipped to `country` (ISO 3166-1 alpha-2). */
export function isMethodAvailable(method, country) {
  const rule = PAYMENT_RULES[method]
  if (!rule) return false
  if (rule.only) return rule.only.includes(country)
  if (rule.except) return !rule.except.includes(country)
  return true
}
