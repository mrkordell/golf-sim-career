type ParseableSchema<T> = {
  parse: (input: unknown) => T;
};

export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '';

export async function request<T>(path: string, init: RequestInit | undefined, schema: ParseableSchema<T>): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, init);
  const rawBody = await response.text();
  const payload = rawBody.length > 0 ? JSON.parse(rawBody) : null;

  if (!response.ok) {
    const message = typeof payload?.message === 'string' ? payload.message : `Request to ${path} failed with status ${response.status}`;
    throw new Error(message);
  }

  return schema.parse(payload);
}
