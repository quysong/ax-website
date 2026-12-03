// Pass BLOB_READ_WRITE_TOKEN explicitly so @vercel/blob does not prefer
// VERCEL_OIDC_TOKEN + BLOB_STORE_ID (which fails in local dev when the
// development OIDC token is not authorized for the Blob store).
export function getBlobToken(): string | undefined {
  return process.env.BLOB_READ_WRITE_TOKEN?.trim() || undefined;
}
