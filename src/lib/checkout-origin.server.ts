const APPROVED_CHECKOUT_ORIGINS = new Set([
  "https://mayandco-boutique.lovable.app",
  "https://id-preview--2fc5a22-c8de-4423-9bf4-67def2ee412b.lovable.app",
]);

function isLocalDevelopmentOrigin(url: URL): boolean {
  return (
    url.protocol === "http:" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
    url.port === "8080"
  );
}

export function resolveTrustedCheckoutOrigin(
  requestUrl: string,
  allowLocalDevelopment: boolean,
): string {
  let url: URL;
  try {
    url = new URL(requestUrl);
  } catch {
    throw new Error("Please start checkout from the official MAY & CO. store.");
  }

  if (APPROVED_CHECKOUT_ORIGINS.has(url.origin)) return url.origin;
  if (allowLocalDevelopment && isLocalDevelopmentOrigin(url)) return url.origin;

  throw new Error("Please start checkout from the official MAY & CO. store.");
}