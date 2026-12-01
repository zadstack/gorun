// Each run has a different server, even when multiple runs share a checkout.
export function adminStorageState(): string {
  return `.auth/admin-${process.env.E2E_PORT}.json`;
}
