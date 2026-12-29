/**
 * eSewa payment service.
 *
 * Implements eSewa's official ePay v2 integration:
 *   1. Merchant builds a form with the order amount + a unique transaction_uuid,
 *      signs a fixed field-set with HMAC-SHA256 using the merchant secret key,
 *      and the browser POSTs that form to eSewa's `/main/v2/form` endpoint.
 *   2. eSewa redirects back to our success/failure URL with a base64-encoded
 *      JSON payload describing the result.
 *   3. We NEVER trust that redirect payload by itself -- we call eSewa's
 *      `/transaction/status/` verification endpoint server-to-server with our
 *      secret key and only mark the order paid if eSewa itself confirms
 *      status "COMPLETE" for the exact product code + amount + transaction id.
 *
 * Credentials (ESEWA_MERCHANT_ID / ESEWA_SECRET_KEY / ESEWA_BASE_URL /
 * ESEWA_STATUS_CHECK_URL) come only from environment variables -- never from
 * frontend code or from source control for production use. The values
 * shipped in .env.example are eSewa's own published RC/UAT **test** merchant
 * credentials, safe to keep in a public repo, and only work against eSewa's
 * sandbox ("rc-epay"/"rc.esewa"), never real money.
 *
 * If ESEWA_SIMULATION_MODE=true (e.g. no internet access in a classroom demo),
 * we skip the live sandbox network calls and simulate the same flow locally,
 * clearly labelled as a simulation -- see `simulate()` below. The rest of the
 * order/payment pipeline (order creation, stock reduction, status updates)
 * is byte-for-byte identical either way, so switching back to the real
 * sandbox (or real production credentials) later needs no code changes.
 */
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

const MERCHANT_ID = process.env.ESEWA_MERCHANT_ID || 'EPAYTEST';
const SECRET_KEY = process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q';
const BASE_URL = process.env.ESEWA_BASE_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
const STATUS_URL = process.env.ESEWA_STATUS_CHECK_URL || 'https://rc.esewa.com.np/api/epay/transaction/status/';
const SUCCESS_URL = process.env.ESEWA_SUCCESS_URL || 'http://localhost:5001/api/payments/esewa/success';
const FAILURE_URL = process.env.ESEWA_FAILURE_URL || 'http://localhost:5001/api/payments/esewa/failure';
const SIMULATION_MODE = String(process.env.ESEWA_SIMULATION_MODE).toLowerCase() === 'true';

/** eSewa signs exactly these fields, in exactly this order, per their v2 spec. */
const SIGNED_FIELD_NAMES = 'total_amount,transaction_uuid,product_code';

function sign(totalAmount, transactionUuid, productCode) {
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
  return crypto.createHmac('sha256', SECRET_KEY).update(message).digest('base64');
}

/**
 * Builds the exact form fields the frontend must POST to eSewa to start a
 * payment. amount fields must reconcile: total_amount = amount + tax_amount
 * + product_service_charge + product_delivery_charge.
 */
function buildPaymentForm({ orderId, orderNumber, amount, deliveryCharge = 0 }) {
  const transactionUuid = `${orderNumber}-${uuidv4().slice(0, 8)}`;
  const totalAmount = Number(amount) + Number(deliveryCharge);
  const signature = sign(totalAmount, transactionUuid, MERCHANT_ID);

  return {
    action: SIMULATION_MODE ? '/api/payments/esewa/simulate' : BASE_URL,
    simulation: SIMULATION_MODE,
    fields: {
      amount: Number(amount).toFixed(2),
      tax_amount: '0',
      product_service_charge: '0',
      product_delivery_charge: Number(deliveryCharge).toFixed(2),
      total_amount: totalAmount.toFixed(2),
      transaction_uuid: transactionUuid,
      product_code: MERCHANT_ID,
      success_url: SUCCESS_URL,
      failure_url: FAILURE_URL,
      signed_field_names: SIGNED_FIELD_NAMES,
      signature,
    },
  };
}

/** Decodes the base64 `data` query param eSewa appends to the success redirect. */
function decodeCallbackPayload(base64Data) {
  const json = Buffer.from(base64Data, 'base64').toString('utf8');
  return JSON.parse(json);
}

/** Recomputes the signature on a decoded callback payload and compares it. */
function verifyCallbackSignature(payload) {
  const expected = sign(payload.total_amount, payload.transaction_uuid, payload.product_code);
  return expected === payload.signature;
}

/**
 * Server-to-server verification against eSewa's status API. This is the
 * authoritative check -- always call this before marking an order paid,
 * never trust the redirect alone (a redirect can be replayed or forged).
 */
async function verifyTransactionStatus({ totalAmount, transactionUuid }) {
  if (SIMULATION_MODE) {
    // In simulation mode there is no real eSewa to call; the simulated
    // callback IS the source of truth (see paymentController's simulate route).
    return { status: 'COMPLETE', simulated: true };
  }

  const url = `${STATUS_URL}?product_code=${MERCHANT_ID}&total_amount=${totalAmount}&transaction_uuid=${transactionUuid}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`eSewa status check failed with HTTP ${response.status}`);
  }
  return response.json(); // { product_code, transaction_uuid, total_amount, status, ref_id }
}

module.exports = {
  MERCHANT_ID,
  SIMULATION_MODE,
  buildPaymentForm,
  decodeCallbackPayload,
  verifyCallbackSignature,
  verifyTransactionStatus,
};
