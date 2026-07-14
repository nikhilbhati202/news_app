/**
 * Per SRS BR-1: a conflicting slug must automatically append a deterministic,
 * incrementing suffix (base, base-2, base-3, ...) until unique.
 */
export async function generateUniqueSlug(
  base: string,
  exists: (candidate: string) => Promise<boolean>,
): Promise<string> {
  let candidate = base;
  let suffix = 2;

  while (await exists(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}
