// Server-only Shopify Storefront API helper.
// Call this from server components or route handlers, never expose private tokens in browser code.
const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const version = process.env.SHOPIFY_API_VERSION || "2025-01";

export async function shopifyRequest<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  if (!domain || !token) throw new Error("Shopify is not configured. Copy .env.example to .env.local and add credentials.");
  const response = await fetch(`https://${domain}/api/${version}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({ query, variables }),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Shopify request failed (${response.status}).`);
  const result = await response.json();
  if (result.errors) throw new Error("Shopify returned a GraphQL error.");
  return result.data as T;
}
