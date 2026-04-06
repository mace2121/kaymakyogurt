const MEDUSA_BACKEND_URL =
  process.env.MEDUSA_BACKEND_URL ?? process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;

const MEDUSA_PUBLISHABLE_KEY =
  process.env.MEDUSA_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

type MedusaFetchOptions = RequestInit & {
  next?: {
    revalidate?: number;
    tags?: string[];
  };
};

export function hasMedusaBackend() {
  return Boolean(MEDUSA_BACKEND_URL);
}

export function getMedusaBackendUrl() {
  return MEDUSA_BACKEND_URL;
}

export async function medusaFetch<T>(path: string, init?: MedusaFetchOptions) {
  if (!MEDUSA_BACKEND_URL) {
    return null;
  }

  try {
    const requestUrl = new URL(path, MEDUSA_BACKEND_URL).toString();
    const response = await fetch(requestUrl, {
      ...init,
      cache: init?.cache ?? (init?.next ? "force-cache" : "no-store"),
      headers: {
        "Content-Type": "application/json",
        ...(MEDUSA_PUBLISHABLE_KEY
          ? {
              "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
            }
          : {}),
        ...init?.headers,
      },
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}
