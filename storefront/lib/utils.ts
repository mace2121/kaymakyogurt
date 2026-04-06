import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const medusaBackendUrl =
  process.env.MEDUSA_BACKEND_URL ?? process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number, currencyCode = "TRY") {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Tarih bilgisi yakında eklenecek";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function isRemoteImageSource(src: string) {
  return /^https?:\/\//i.test(src);
}

function isLocalLikeHostname(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

function isMedusaManagedRemoteImage(src: string) {
  if (!isRemoteImageSource(src)) {
    return false;
  }

  try {
    const url = new URL(src);

    if (isLocalLikeHostname(url.hostname)) {
      return true;
    }

    if (!medusaBackendUrl) {
      return false;
    }

    const backend = new URL(medusaBackendUrl);

    return url.origin === backend.origin;
  } catch {
    return false;
  }
}

export function shouldBypassImageOptimization(src: string) {
  if (!src) {
    return false;
  }

  if (src.startsWith("data:")) {
    return true;
  }

  if (!isRemoteImageSource(src)) {
    return src.toLowerCase().endsWith(".svg");
  }

  try {
    const url = new URL(src);

    if (isMedusaManagedRemoteImage(src)) {
      return true;
    }

    return url.pathname.toLowerCase().endsWith(".svg");
  } catch {
    return true;
  }
}

export function resolveManagedImageSource(src: string, backendUrl?: string) {
  if (!src) {
    return src;
  }

  if (
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.startsWith("/") ||
    isRemoteImageSource(src)
  ) {
    return src;
  }

  if (!backendUrl) {
    return src;
  }

  try {
    return new URL(src, backendUrl).toString();
  } catch {
    return src;
  }
}
