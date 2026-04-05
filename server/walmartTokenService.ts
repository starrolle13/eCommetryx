/**
 * Walmart Marketplace API — Server-Side Token Service
 *
 * Handles:
 * - Token generation using Client ID + Client Secret (Basic Auth)
 * - Token caching in the database
 * - Automatic regeneration on expiration
 * - All Walmart API calls are server-side only
 */

import { getValidToken, saveToken } from "./db";

const WALMART_TOKEN_URL = "https://marketplace.walmartapis.com/v3/token";

interface WalmartTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

/**
 * Generates a new Walmart access token using Basic Auth (Client ID:Client Secret)
 */
async function generateWalmartToken(clientId: string, clientSecret: string): Promise<WalmartTokenResponse> {
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const response = await fetch(WALMART_TOKEN_URL, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Accept": "application/json",
      "WM_SVC.NAME": "Walmart Marketplace",
      "WM_QOS.CORRELATION_ID": `ecommetryx-${Date.now()}`,
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Walmart token generation failed (${response.status}): ${errorText}`);
  }

  return response.json() as Promise<WalmartTokenResponse>;
}

/**
 * Gets a valid token from cache, or generates a new one if expired/missing.
 * This is the main entry point for all Walmart API calls.
 */
export async function getWalmartAccessToken(
  connectionId: number,
  clientId: string,
  clientSecret: string
): Promise<string> {
  // Check cache first
  const cached = await getValidToken(connectionId);
  if (cached) {
    return cached.accessToken;
  }

  // Generate new token
  const tokenData = await generateWalmartToken(clientId, clientSecret);

  // Cache it
  await saveToken(connectionId, tokenData.access_token, tokenData.expires_in);

  return tokenData.access_token;
}

/**
 * Makes an authenticated Walmart API request.
 */
export async function walmartApiRequest<T>(
  connectionId: number,
  clientId: string,
  clientSecret: string,
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const accessToken = await getWalmartAccessToken(connectionId, clientId, clientSecret);

  const url = endpoint.startsWith("http")
    ? endpoint
    : `https://marketplace.walmartapis.com${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "WM_SEC.ACCESS_TOKEN": accessToken,
      "WM_CONSUMER.CHANNEL.TYPE": "SWAGGER_CATALOG",
      "WM_QOS.CORRELATION_ID": `ecommetryx-${Date.now()}`,
      "WM_SVC.NAME": "Walmart Marketplace",
      "Accept": "application/json",
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  if (response.status === 401) {
    // Token might be stale despite cache — force regenerate
    const tokenData = await generateWalmartToken(clientId, clientSecret);
    await saveToken(connectionId, tokenData.access_token, tokenData.expires_in);

    const retryResponse = await fetch(url, {
      ...options,
      headers: {
        "Authorization": `Bearer ${tokenData.access_token}`,
        "WM_SEC.ACCESS_TOKEN": tokenData.access_token,
        "WM_CONSUMER.CHANNEL.TYPE": "SWAGGER_CATALOG",
        "WM_QOS.CORRELATION_ID": `ecommetryx-retry-${Date.now()}`,
        "WM_SVC.NAME": "Walmart Marketplace",
        "Accept": "application/json",
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    });

    if (!retryResponse.ok) {
      const err = await retryResponse.text();
      throw new Error(`Walmart API error (${retryResponse.status}): ${err}`);
    }
    return retryResponse.json() as Promise<T>;
  }

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Walmart API error (${response.status}): ${err}`);
  }

  return response.json() as Promise<T>;
}

/**
 * Fetches orders from Walmart Marketplace API.
 * Returns normalized order data ready for storage.
 */
export async function fetchWalmartOrders(
  connectionId: number,
  clientId: string,
  clientSecret: string,
  createdStartDate?: string,
  limit = 200
) {
  const params = new URLSearchParams({
    limit: String(limit),
    ...(createdStartDate ? { createdStartDate } : {}),
  });

  const data = await walmartApiRequest<{
    list?: {
      elements?: {
        order?: Array<{
          purchaseOrderId: string;
          orderDate: number;
          orderTotal?: { amount: string; currency: string };
          shippingInfo?: { estimatedDeliveryDate?: string };
          orderLines?: {
            orderLine?: Array<{
              charges?: {
                charge?: Array<{ chargeType: string; chargeAmount: { amount: string } }>;
              };
            }>;
          };
        }>;
      };
    };
  }>(connectionId, clientId, clientSecret, `/v3/orders?${params.toString()}`);

  const rawOrders = data?.list?.elements?.order ?? [];

  return rawOrders.map((o) => {
    const orderTotal = parseFloat(o.orderTotal?.amount ?? "0");
    // Extract customer-paid shipping from charges
    let customerShipping = 0;
    for (const line of o.orderLines?.orderLine ?? []) {
      for (const charge of line.charges?.charge ?? []) {
        if (charge.chargeType === "SHIPPING") {
          customerShipping += parseFloat(charge.chargeAmount?.amount ?? "0");
        }
      }
    }
    return {
      externalOrderId: o.purchaseOrderId,
      orderDate: new Date(o.orderDate),
      orderTotal: orderTotal.toFixed(2),
      customerPaidShipping: customerShipping.toFixed(2),
      status: "delivered" as const,
      channel: "walmart" as const,
      currency: o.orderTotal?.currency ?? "USD",
      rawData: JSON.stringify(o),
    };
  });
}
