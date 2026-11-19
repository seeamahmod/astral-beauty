// Branded transactional email (order confirmation + itemised receipt) sent through Gmail SMTP.
// Needs SMTP_USER (your Gmail address) and SMTP_PASS (a Google App Password). Never throws.
import nodemailer from 'nodemailer'

export const emailConfigured = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS)

const C = { brand: '#453030', brand700: '#634545', blush: '#ebe0e0', soft: '#dfd2d2', surface: '#fbf9f9', ink: '#2a2a2a', muted: '#7d6a6a', line: '#e9dede' }
const FONT = "'Inter Tight', 'Helvetica Neue', Helvetica, Arial, sans-serif"

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const money = (cents) => '$' + (cents / 100).toFixed(2)
const METHOD = { card: 'Credit / debit card', stripe: 'Card (Stripe)', googlepay: 'Google Pay', applepay: 'Apple Pay', paypal: 'PayPal', bkash: 'bKash', 'bkash-online': 'bKash', bank: 'Bank transfer', cod: 'Cash on delivery' }
const PAYMENT = { paid: 'Paid', pending: 'Awaiting payment', awaiting_verification: 'Verifying payment', pay_on_delivery: 'Pay on delivery', failed: 'Failed', refunded: 'Refunded' }

function nextSteps(order) {
  if (order.method === 'cod') return 'Please keep the exact amount ready — you’ll pay the courier in cash when your parcel arrives.'
  if (order.method === 'bank') {
    const b = process.env.BANK_ACCOUNT_NUMBER
    return b
      ? `Please transfer ${money(order.total)} to ${esc(process.env.BANK_NAME || 'our bank')}, account ${esc(process.env.BANK_ACCOUNT_NAME || '')} · ${esc(b)}${process.env.BANK_SWIFT ? ` (SWIFT ${esc(process.env.BANK_SWIFT)})` : ''}, using <strong>${esc(order.ref)}</strong> as the reference. We ship as soon as it arrives.`
      : `Our team will email you the bank details shortly. Please use <strong>${esc(order.ref)}</strong> as the transfer reference.`
  }
  if (order.payment_status === 'awaiting_verification') return 'We’re verifying your payment and will let you know as soon as it’s confirmed.'
  return 'We’re preparing your order now and will email you again when it ships.'
}

export function orderEmail(order, site) {
  const track = `${site}/track?ref=${encodeURIComponent(order.ref)}`
  const c = order.customer || {}
  const date = new Date(order.created_at || Date.now()).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })
  const rows = (order.items || [])
    .map(
      (i) => `<tr>
        <td style="padding:14px 0;border-bottom:1px solid ${C.line};font:400 15px/1.4 ${FONT};color:${C.brand}">${esc(i.name)}${i.shade ? `<br><span style="color:${C.muted};font-size:13px">${esc(i.shade)}</span>` : ''}</td>
        <td style="padding:14px 0;border-bottom:1px solid ${C.line};font:400 15px/1.4 ${FONT};color:${C.muted};text-align:center">${i.qty} × ${money(i.unit)}</td>
        <td style="padding:14px 0;border-bottom:1px solid ${C.line};font:500 15px/1.4 ${FONT};color:${C.brand};text-align:right">${money(i.total)}</td>
      </tr>`,
    )
    .join('')
  const address = [c.name, c.line1, [c.city, c.postal].filter(Boolean).join(' '), c.country, c.phone].filter(Boolean).map(esc).join('<br>')

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Your Astrál order ${esc(order.ref)}</title></head>
<body style="margin:0;padding:0;background:${C.blush}">
<div style="display:none;max-height:0;overflow:hidden">Order ${esc(order.ref)} is confirmed — thank you for shopping with Astrál.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.blush}"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff">
  <tr><td style="background:${C.brand};padding:12px;text-align:center;font:500 12px/1 ${FONT};letter-spacing:.06em;color:#d5c3c3;text-transform:uppercase">Free worldwide shipping on orders over $500</td></tr>
  <tr><td style="padding:36px 40px 8px;text-align:center;font:500 40px/1 ${FONT};letter-spacing:-1.5px;color:${C.brand}">Astrál</td></tr>
  <tr><td style="padding:28px 40px 0;text-align:center">
    <p style="margin:0 0 10px;font:500 13px/1 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${C.muted}">Order confirmed</p>
    <h1 style="margin:0;font:500 34px/1.15 ${FONT};letter-spacing:-1px;color:${C.brand}">Thank you, ${esc((c.name || '').split(' ')[0] || 'beautiful')}.</h1>
    <p style="margin:16px 0 0;font:400 16px/1.6 ${FONT};color:${C.muted}">Your order has been placed. ${nextSteps(order)}</p>
  </td></tr>
  <tr><td style="padding:28px 40px 0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.surface}"><tr>
      <td style="padding:18px 20px;font:400 13px/1.5 ${FONT};color:${C.muted}">Order number<br><span style="font:500 20px/1.3 ${FONT};color:${C.brand};letter-spacing:.02em">${esc(order.ref)}</span></td>
      <td style="padding:18px 20px;font:400 13px/1.5 ${FONT};color:${C.muted};text-align:right">Placed on<br><span style="font:500 15px/1.3 ${FONT};color:${C.brand}">${date}</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:28px 40px 0">
    <p style="margin:0 0 6px;font:500 13px/1 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${C.muted}">Receipt</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}
      <tr><td colspan="2" style="padding:14px 0 4px;font:400 15px ${FONT};color:${C.muted}">Subtotal</td><td style="padding:14px 0 4px;text-align:right;font:400 15px ${FONT};color:${C.brand}">${money(order.subtotal)}</td></tr>
      <tr><td colspan="2" style="padding:4px 0;font:400 15px ${FONT};color:${C.muted}">Shipping</td><td style="padding:4px 0;text-align:right;font:400 15px ${FONT};color:${C.brand}">${order.shipping ? money(order.shipping) : 'Free'}</td></tr>
      <tr><td colspan="2" style="padding:12px 0 0;border-top:1px solid ${C.soft};font:500 18px ${FONT};color:${C.brand}">Total</td><td style="padding:12px 0 0;border-top:1px solid ${C.soft};text-align:right;font:500 18px ${FONT};color:${C.brand}">${money(order.total)} ${esc(order.currency || 'USD')}</td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:28px 40px 0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td valign="top" style="width:50%;padding-right:12px;font:400 14px/1.6 ${FONT};color:${C.brand}"><span style="font:500 13px/1 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${C.muted}">Payment</span><br>${esc(METHOD[order.method] || order.method)}<br><span style="color:${C.muted}">${esc(PAYMENT[order.payment_status] || '')}</span></td>
      <td valign="top" style="width:50%;padding-left:12px;font:400 14px/1.6 ${FONT};color:${C.brand}">${address ? `<span style="font:500 13px/1 ${FONT};letter-spacing:.08em;text-transform:uppercase;color:${C.muted}">Ship to</span><br>${address}` : ''}</td>
    </tr></table>
  </td></tr>
  <tr><td align="center" style="padding:32px 40px 8px">
    <a href="${track}" style="display:inline-block;background:${C.brand};color:#ffffff;text-decoration:none;font:500 16px/1 ${FONT};padding:20px 34px">Track your order</a>
    <p style="margin:14px 0 0;font:400 13px/1.5 ${FONT};color:${C.muted}">Or visit ${esc(site.replace(/^https?:\/\//, ''))}/track and enter <strong style="color:${C.brand}">${esc(order.ref)}</strong> with this email address.</p>
  </td></tr>
  <tr><td style="padding:32px 40px;margin-top:24px;background:${C.brand};font:400 13px/1.7 ${FONT};color:rgba(255,255,255,.75);text-align:center">
    Questions? Reply to this email or call (503) 338-2573.<br>©${new Date().getFullYear()} Astrál Beauty · 214 Mercer Street, New York, NY 10012
  </td></tr>
</table></td></tr></table></body></html>`

  const text = [
    `Astrál — Order confirmed`,
    `Order number: ${order.ref}`,
    `Placed on: ${date}`,
    '',
    ...(order.items || []).map((i) => `${i.name}${i.shade ? ` (${i.shade})` : ''} — ${i.qty} × ${money(i.unit)} = ${money(i.total)}`),
    '',
    `Subtotal: ${money(order.subtotal)}`,
    `Shipping: ${order.shipping ? money(order.shipping) : 'Free'}`,
    `Total: ${money(order.total)} ${order.currency || 'USD'}`,
    `Payment: ${METHOD[order.method] || order.method} — ${PAYMENT[order.payment_status] || ''}`,
    '',
    nextSteps(order).replace(/<[^>]+>/g, ''),
    '',
    `Track your order: ${track}`,
  ].join('\n')

  return { subject: `Your Astrál order ${order.ref} is confirmed`, html, text }
}

let transport
export async function sendOrderEmail(order, site) {
  if (!emailConfigured() || !order?.email) return false
  try {
    transport ||= nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 465,
      secure: (Number(process.env.SMTP_PORT) || 465) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
    const { subject, html, text } = orderEmail(order, site)
    await transport.sendMail({
      from: `"${process.env.MAIL_FROM_NAME || 'Astrál Beauty'}" <${process.env.SMTP_USER}>`,
      to: order.email,
      replyTo: process.env.SMTP_USER,
      subject,
      html,
      text,
      attachments: [{ filename: `Astral-receipt-${order.ref}.html`, content: html, contentType: 'text/html' }],
    })
    return true
  } catch {
    return false
  }
}
