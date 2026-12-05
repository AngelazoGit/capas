# CAPAS — Worker de entrega automática de licencias (Stripe)

Firma una clave única `CAPAS-...` por venta y la envía por email al comprador al
instante. La firma Ed25519 (WebCrypto) es byte-compatible con la verificación del
binario. Pensado para **Stripe** (Checkout / Payment Links / Managed Payments).

Flujo:  Stripe (venta) → webhook `checkout.session.completed` → este Worker (firma + email con Resend) → comprador.

## Piezas
- **KV binding** `CAPAS_KEYS` (guarda la clave por pedido; idempotente).
- **Secretos** (cifrados):
  - `CAPAS_PRIVATE_KEY` = tu clave privada Ed25519 (64 hex). Pareja de la pública del .exe.
  - `STRIPE_WEBHOOK_SECRET` = el "Signing secret" (`whsec_...`) que te da Stripe al crear el webhook.
    (El Worker también acepta el valor en `LS_WEBHOOK_SECRET` por compatibilidad, así puedes
    reutilizar ese mismo secreto cambiándole el valor al `whsec_...`.)
  - `RESEND_API_KEY` = API key de Resend.
  - `ADMIN_SECRET` (opcional) = para el endpoint de reenvío `/lookup`.
- **Variables** (opcionales): `FROM_EMAIL` (por defecto `CAPAS <keys@capas.dev>`);
  `VENDEDOR_NOMBRE`, `VENDEDOR_NIF`, `VENDEDOR_DIRECCION` (identidad del vendedor en la
  confirmación de compra; vacías = solo `@angelazo`; la ley de consumidores pide nombre y
  dirección del vendedor: ver la sección de abajo); `MERCHANT_OF_RECORD` = `stripe` si se
  vende con Stripe Managed Payments (el correo lo dice).

## Consumidores y datos personales (RGPD / TRLGDCU)
- El correo de la clave incluye la **confirmación de la compra** en soporte duradero:
  producto, importe, fecha, pedido (`pi_…`), vendedor, enlaces a términos y privacidad y,
  si la sesión trae `consent.terms_of_service = "accepted"`, la constancia de que el
  comprador **aceptó los términos y la entrega inmediata con pérdida del desistimiento**
  (art. 103 m TRLGDCU). Si no lo trae, el correo le recuerda que puede desistir en 14 días.
- Para que el consentimiento exista, en **cada Payment Link** de Stripe: *Advanced options →
  Require customers to accept your terms of service* (URL de términos en *Settings → Public
  details*: `https://capas.dev/terminos/`) y un **Custom text** encima del botón de pagar:
  «Al pagar aceptas los Términos de venta y consientes expresamente que la licencia se te
  entregue de inmediato, reconociendo que pierdes el derecho de desistimiento de 14 días.
  Mantienes la garantía legal.» (y en inglés).
- KV guarda por pedido `{token, edicion, email, ts, consentimiento}` y **caduca a los 6 años**
  (`RETENCION_DIAS`). Política publicada: https://capas.dev/privacidad/ (apartado 2.4).
  Si alguien pide la supresión: `npx wrangler kv key delete --binding CAPAS_KEYS order:<cs_…>`
  (los datos fiscales los conserva Stripe).

## Edición Pro vs Studio
El Worker la decide así:
1. Si el Payment Link lleva **metadata `edition` = `pro` o `studio`** → usa eso (recomendado).
2. Si no, por el **importe**: `amount_total` ≥ 3800 (38 $) → Studio; si no → Pro.
   (Separa Pro de Studio incluso con el 40% de descuento: Studio con descuento = 47,40 $.)

Al crear los Payment Links en Stripe, añade metadata `edition=pro` / `edition=studio`
para que sea exacto aunque cambies precios.

## Despliegue (resumen)
1. **Cloudflare Worker** `capas-license`: pega `worker.js`, crea KV `capas-keys` y
   enlázalo como `CAPAS_KEYS`. Añade los secretos de arriba. Deploy.
2. **Stripe → Developers → Webhooks → Add endpoint**:
   - URL = la del Worker (`https://capas-license.<sub>.workers.dev`).
   - Evento = **`checkout.session.completed`**.
   - Copia el **Signing secret** (`whsec_...`) → ponlo en el secreto `STRIPE_WEBHOOK_SECRET`
     del Worker (o reutiliza `LS_WEBHOOK_SECRET` con ese valor).
3. **Stripe → Products**: crea CAPAS Pro (29 $) y CAPAS Studio (79 $), y un **Payment Link**
   por producto, con metadata `edition=pro` / `edition=studio`. Esos enlaces son los botones de la web.
4. **Probar**: compra de prueba en modo test → llega el email con la clave → se activa en CAPAS.

## Reenviar una clave (soporte)
`GET /lookup?order=<session_id>` con cabecera `Authorization: Bearer <ADMIN_SECRET>`.

> La clave privada vive SOLO como secreto del Worker; nunca en el repo ni en el chat.
