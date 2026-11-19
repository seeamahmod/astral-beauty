// GET /api/payment-config — which payment methods are live on this deployment.
// Exposes only booleans and the public payment instructions; never any secret.
import { bkashConfigured } from './_lib.js'

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    res.statusCode = 405
    return res.end()
  }
  const bank = process.env.BANK_ACCOUNT_NUMBER
    ? {
        bankName: process.env.BANK_NAME || '',
        accountName: process.env.BANK_ACCOUNT_NAME || '',
        accountNumber: process.env.BANK_ACCOUNT_NUMBER,
        branch: process.env.BANK_BRANCH || '',
        swift: process.env.BANK_SWIFT || '',
        routing: process.env.BANK_ROUTING || '',
      }
    : null
  res.statusCode = 200
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(
    JSON.stringify({
      stripe: Boolean(process.env.STRIPE_SECRET_KEY),
      bkash: bkashConfigured() ? 'api' : process.env.BKASH_MERCHANT_NUMBER ? 'manual' : false,
      bkashNumber: bkashConfigured() ? null : process.env.BKASH_MERCHANT_NUMBER || null,
      bkashRate: Number(process.env.BKASH_USD_RATE) || 122,
      bank,
      cod: process.env.COD_ENABLED !== 'false',
    }),
  )
}
