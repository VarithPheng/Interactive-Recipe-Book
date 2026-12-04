// Turns anything that was thrown into a message for a toast or an inline error.
export function errorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  return err instanceof Error ? err.message : fallback;
}
