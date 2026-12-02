import crypto from "crypto";

function getHmacSecret(): string {
  return (
    process.env.SESSION_SECRET ??
    (process.env.NODE_ENV === "production"
      ? ""
      : "dev-only-insecure-alzaika-session-secret-change-me")
  );
}

export function signOrderAccessToken(orderCode: string): string {
  const secret = getHmacSecret();
  if (!secret) return "";
  return crypto
    .createHmac("sha256", secret)
    .update(`order:${orderCode}`)
    .digest("hex")
    .slice(0, 24);
}

export function verifyOrderAccessToken(orderCode: string, token: string): boolean {
  const expected = signOrderAccessToken(orderCode);
  if (!expected || !token || token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token));
}
