/**
 * Try the primary provider; on any failure, attempt one fallback call before
 * giving up. No retries within a provider — this stays a single deterministic
 * attempt per provider, consistent with the app's no-unbounded-retries contract.
 */
export async function withFallback(primary: () => Promise<string>, fallback: () => Promise<string>): Promise<string> {
  try {
    return await primary();
  } catch (primaryErr) {
    try {
      return await fallback();
    } catch {
      throw primaryErr;
    }
  }
}
