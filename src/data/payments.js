// Which payment methods are offered in which delivery country — pure data, shared by the
// checkout page and the /api/order function (so the server enforces the same rules).
//
// only:   offered only in these countries
// except: offered everywhere except these countries
// (neither = offered everywhere: the common methods)

export const PAYMENT_RULES = {
  card: {},
  googlepay: {},
  bank: {},
  applepay: { except: ['BD', 'IN'] },
  paypal: { except: ['BD'] },
  bkash: { only: ['BD'] },
  nagad: { only: ['BD'] },
  cod: { only: ['BD', 'IN', 'AE', 'SA', 'MY'] },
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
