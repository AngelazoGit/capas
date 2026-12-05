// CAPAS — entrega automática de licencias (Cloudflare Worker).
//
// Al recibir el webhook "checkout.session.completed" de Stripe: verifica la
// firma, decide la edición (Pro/Studio), firma una clave única CAPAS-... con la
// clave privada Ed25519 (secreto del Worker) y la envía por email al comprador
// con Resend. Idempotente: cada pedido conserva su misma clave aunque el webhook
// se reintente. Nada de esto expone la clave privada: vive solo como secreto.
//
// Secretos (Settings → Variables → Encrypt): CAPAS_PRIVATE_KEY, STRIPE_WEBHOOK_SECRET
// (o LS_WEBHOOK_SECRET), RESEND_API_KEY. Variables normales: FROM_EMAIL (opcional),
// VENDEDOR_NOMBRE / VENDEDOR_NIF / VENDEDOR_DIRECCION (opcionales: identidad del vendedor
// en el correo de confirmación; vacías = solo «@angelazo»). Binding KV: CAPAS_KEYS.
// Secreto opcional: ADMIN_SECRET.
//
// Datos personales (RGPD): por pedido se guarda en KV solo {clave, edición, correo,
// fecha, si aceptó los términos y la entrega inmediata}, para poder reenviar la clave y
// probar el consentimiento; caduca sola a los RETENCION_DIAS (plazo mercantil, 6 años).
// En los registros no se escribe nunca el correo ni la clave. Política publicada:
// https://capas.dev/privacidad/ (apartado 2.4).

const subtle = globalThis.crypto.subtle;
// Conservación de cada pedido en KV (días). Ver docs/tools/legal_recoveranything.js
// (política de privacidad, apartado 2.4): «lo borra solo a los 6 años».
const RETENCION_DIAS = 6 * 365;
const enc = (s) => new TextEncoder().encode(s);
const hexToBytes = (h) => new Uint8Array(h.trim().match(/.{2}/g).map((x) => parseInt(x, 16)));
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function b64url(d) {
  let s = '';
  for (let i = 0; i < d.length; i += 3) {
    const b = [d[i], d[i + 1] || 0, d[i + 2] || 0];
    const n = (b[0] << 16) | (b[1] << 8) | b[2];
    const take = Math.min(3, d.length - i) + 1;
    for (let j = 0; j < take; j++) s += B64[(n >> (18 - 6 * j)) & 0x3f];
  }
  return s;
}
function u64le(buf, off, num) {
  let v = BigInt(num);
  for (let i = 0; i < 8; i++) { buf[off + i] = Number(v & 0xffn); v >>= 8n; }
}

// Firma una clave CAPAS-... (mismo formato que el binario: 24 datos + 64 firma).
async function firmarClave(privHex, edicion, dias) {
  const seed = hexToBytes(privHex);
  if (seed.length !== 32) throw new Error('CAPAS_PRIVATE_KEY debe ser 32 bytes (64 hex)');
  const pkcs8 = new Uint8Array([0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20, ...seed]);
  const key = await subtle.importKey('pkcs8', pkcs8, { name: 'Ed25519' }, false, ['sign']);
  const now = Math.floor(Date.now() / 1000);
  const expira = dias > 0 ? now + dias * 86400 : 0;
  const id = crypto.getRandomValues(new Uint8Array(6));
  const msg = new Uint8Array(24);
  msg[0] = 1;
  msg[1] = edicion === 'studio' ? 2 : edicion === 'pro' ? 1 : 0;
  u64le(msg, 2, now);
  u64le(msg, 10, expira);
  msg.set(id, 18);
  const sig = new Uint8Array(await subtle.sign('Ed25519', key, msg));
  const payload = new Uint8Array(88);
  payload.set(msg, 0);
  payload.set(sig, 24);
  return 'CAPAS-' + b64url(payload);
}

// Verifica la firma de un webhook de Stripe (cabecera Stripe-Signature: t=..,v1=..).
async function verificarStripe(secret, header, cuerpo) {
  if (!header) return false;
  const p = {};
  for (const kv of header.split(',')) { const i = kv.indexOf('='); if (i > 0) p[kv.slice(0, i).trim()] = kv.slice(i + 1).trim(); }
  if (!p.t || !p.v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(p.t)) > 300) return false; // tolerancia 5 min
  const key = await subtle.importKey('raw', enc(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  try { return await subtle.verify('HMAC', key, hexToBytes(p.v1), enc(`${p.t}.${cuerpo}`)); } catch { return false; }
}

// Importe total en céntimos, robusto ante versiones antiguas de la API de Stripe
// (amount_total moderno, display_items antiguo, o line_items si viene expandido).
function importeDe(s) {
  if (typeof s?.amount_total === 'number') return s.amount_total;
  if (Array.isArray(s?.display_items)) return s.display_items.reduce((a, it) => a + (Number(it.amount) || 0) * (Number(it.quantity) || 1), 0);
  if (Array.isArray(s?.line_items?.data)) return s.line_items.data.reduce((a, it) => a + (Number(it.amount_total) || 0), 0);
  return 0;
}

function edicionDesde(session) {
  // Fuente de verdad: metadata.edition del Payment Link (ponla SIEMPRE en el link).
  // Fallback por importe con umbral de 38$ (3800): separa Pro ($29, o $17,40 con
  // 40% off) de Studio ($79, o $47,40 con 40% off). Si usas descuentos mayores,
  // la metadata es imprescindible para no confundir ediciones.
  const m = (session?.metadata?.edition || '').toLowerCase();
  if (m === 'studio' || m === 'pro') return m;
  return importeDe(session) >= 3800 ? 'studio' : 'pro';
}

const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ¿Aceptó el comprador los términos en el pago? (Payment Link con «Require customers to
// accept your terms of service»: Stripe lo devuelve en consent.terms_of_service.)
const consintio = (s) => s?.consent?.terms_of_service === 'accepted';

// Resumen de la compra para el correo: es la confirmación en soporte duradero que exige
// la ley de consumidores (TRLGDCU arts. 98.7 y 103 m), con la constancia del consentimiento.
function resumenCompra(env, session, rec) {
  const cents = importeDe(session);
  const moneda = String(session?.currency || 'usd').toUpperCase();
  const importe = cents ? `${(cents / 100).toFixed(2)} ${moneda}` : '—';
  const fecha = new Date((Number(session?.created) || Math.floor(rec.ts / 1000)) * 1000).toISOString().slice(0, 10);
  const pedido = String(session?.payment_intent || session?.id || '');
  const ed = rec.edicion === 'studio' ? 'Studio' : 'Pro';
  const vendedor = [env.VENDEDOR_NOMBRE || '@angelazo', env.VENDEDOR_NIF, env.VENDEDOR_DIRECCION].filter(Boolean).map(escHtml).join(' · ');
  const ok = rec.consentimiento;
  return `<hr style="border:none;border-top:1px solid #e4e4ea;margin:18px 0">
    <p style="color:#555;font-size:13px"><b>Purchase confirmation · Confirmación de la compra</b><br>
    CAPAS ${ed} · ${escHtml(importe)} · ${fecha} · ${escHtml(pedido)}<br>
    Seller / Vendedor: ${vendedor} · <a href="https://capas.dev/aviso-legal/">capas.dev/aviso-legal</a>${env.MERCHANT_OF_RECORD === 'stripe' ? '<br>Payment processed by Stripe as reseller (merchant of record). / Pago procesado por Stripe como revendedor.' : ''}</p>
    <p style="color:#555;font-size:13px">${ok
      ? 'You accepted the <a href="https://capas.dev/terminos/">sales terms</a> and expressly consented to immediate delivery of this digital content, acknowledging that you thereby lose the 14-day right of withdrawal. The legal guarantee of conformity still applies.'
      : 'Sales terms: <a href="https://capas.dev/terminos/">capas.dev/terminos</a>. You may withdraw from this purchase within 14 days by writing to contacto@capas.dev. The legal guarantee of conformity applies.'}
    <br>${ok
      ? 'Aceptaste los <a href="https://capas.dev/es/terminos/">términos de venta</a> y consentiste expresamente la entrega inmediata de este contenido digital, reconociendo que así pierdes el derecho de desistimiento de 14 días. Mantienes la garantía legal de conformidad.'
      : 'Términos de venta: <a href="https://capas.dev/es/terminos/">capas.dev/es/terminos</a>. Puedes desistir de esta compra en 14 días escribiendo a contacto@capas.dev. Tienes la garantía legal de conformidad.'}
    <br>Privacy / Privacidad: <a href="https://capas.dev/privacidad/">capas.dev/privacidad</a></p>`;
}

function emailHtml(token, edicion, resumen = '') {
  const ed = edicion === 'studio' ? 'Studio' : 'Pro';
  return `<div style="font-family:system-ui,sans-serif;max-width:580px;margin:0 auto;color:#1a1b1f">
    <h2 style="font-family:Georgia,serif">Your CAPAS ${ed} license · Tu licencia CAPAS ${ed}</h2>
    <p><b>Thanks for your purchase!</b> Two quick steps:</p>
    <p><b>1.</b> Download CAPAS (free): <a href="https://capas.dev">capas.dev</a> → <b>Download</b></p>
    <p><b>2.</b> Activate with your license key:</p>
    <pre style="background:#f1f1f4;border:1px solid #e4e4ea;padding:12px;font-size:13px;white-space:pre-wrap;word-break:break-all">${token}</pre>
    <p>In CAPAS open <b>Parameters</b> → <b>Activate with key</b> and paste it. (Or save it in a file named <code>capas.lic</code> next to <code>capas.exe</code>.)</p>
    <p style="color:#73767f;font-size:13px">It works offline — no account needed. Keep this email to re-activate on another computer.</p>
    <hr style="border:none;border-top:1px solid #e4e4ea;margin:18px 0">
    <p style="color:#555"><b>Español:</b> ¡Gracias por tu compra! <b>1.</b> Descarga CAPAS (gratis) en <a href="https://capas.dev">capas.dev</a> → <b>Download</b>. <b>2.</b> Ábrelo → <b>Parámetros</b> → <b>Activar con clave</b> y pega la clave de arriba (o guárdala en un archivo <code>capas.lic</code> junto a <code>capas.exe</code>). Funciona sin conexión; guarda este email para reactivar en otro equipo.</p>
    ${resumen}
    <hr style="border:none;border-top:1px solid #e4e4ea">
    <p style="color:#73767f;font-size:12px">CAPAS · capas.dev</p>
  </div>`;
}

async function enviarEmail(env, to, token, edicion, resumen) {
  const from = env.FROM_EMAIL || 'CAPAS <keys@capas.dev>';
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject: `Your CAPAS ${edicion === 'studio' ? 'Studio' : 'Pro'} license key`, html: emailHtml(token, edicion, resumen) }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);

    if (req.method === 'GET' && url.pathname === '/') {
      return new Response('CAPAS license worker: OK', { status: 200 });
    }

    // Reenvío manual de una clave ya emitida (soporte): /lookup?order=ID
    if (req.method === 'GET' && url.pathname === '/lookup') {
      const auth = req.headers.get('Authorization') || '';
      if (!env.ADMIN_SECRET || auth !== `Bearer ${env.ADMIN_SECRET}`) return new Response('unauthorized', { status: 401 });
      const rec = await env.CAPAS_KEYS.get(`order:${url.searchParams.get('order')}`);
      return rec ? new Response(rec, { status: 200, headers: { 'Content-Type': 'application/json' } }) : new Response('not found', { status: 404 });
    }

    if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });

    const raw = await req.text();
    const secreto = env.STRIPE_WEBHOOK_SECRET || env.LS_WEBHOOK_SECRET;
    if (!(await verificarStripe(secreto, req.headers.get('Stripe-Signature'), raw))) {
      return new Response('bad signature', { status: 401 });
    }

    let body;
    try { body = JSON.parse(raw); } catch { return new Response('bad json', { status: 400 }); }

    if (body?.type !== 'checkout.session.completed') return new Response('ignored', { status: 200 });

    const session = body?.data?.object || {};
    // Los webhooks de Stripe son de toda la cuenta: las ventas de otros productos
    // (p. ej. RecoverAnything) no deben generar una clave de CAPAS.
    if (session.metadata?.producto === 'recoveranything' || session.metadata?.plan) { return new Response('ignored: other product', { status: 200 }); }
    const orderId = String(session.id ?? '');
    const email = session.customer_details?.email || session.customer_email;
    if (!orderId || !email) return new Response('missing order/email', { status: 200 });
    if (session.payment_status && session.payment_status !== 'paid') return new Response('unpaid', { status: 200 });

    const clave = `order:${orderId}`;
    let rec = await env.CAPAS_KEYS.get(clave, { type: 'json' });
    if (!rec) {
      const edicion = edicionDesde(session);
      const token = await firmarClave(env.CAPAS_PRIVATE_KEY, edicion, 0);
      rec = { token, edicion, email, ts: Date.now(), consentimiento: consintio(session) };
      await env.CAPAS_KEYS.put(clave, JSON.stringify(rec), { expirationTtl: RETENCION_DIAS * 86400 });
    }

    // Enviar (o reenviar) el email. Si falla, 500 → Stripe reintenta
    // y reutiliza la misma clave almacenada.
    try {
      await enviarEmail(env, rec.email, rec.token, rec.edicion, resumenCompra(env, session, rec));
    } catch (e) {
      return new Response(`email failed: ${e.message}`, { status: 500 });
    }

    return new Response('ok', { status: 200 });
  },
};
