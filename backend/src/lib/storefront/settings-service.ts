import type StorefrontModuleService from "../../modules/storefront/service"
import {
  storefrontPublicSettingDefaults,
  storefrontSettingDefaults,
  type PublicStorefrontSettingKey,
  type StorefrontSettingKey,
} from "./settings-data"

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

const LEGACY_TEXT_REPLACEMENTS: Array<[string, string]> = [
  ["Google ile giris yap", "Google ile giriş yap"],
  ["Kart ile odeme", "Kart ile ödeme"],
  [
    "Aktif odeme altyapiniz uzerinden guvenli odeme alinir.",
    "Aktif ödeme altyapınız üzerinden güvenli ödeme alınır.",
  ],
]

function countSuspiciousCharacters(value: string) {
  let score = 0

  for (const char of value) {
    const codePoint = char.codePointAt(0) ?? 0

    if (
      char === "Ã" ||
      char === "Å" ||
      char === "Ä" ||
      char === "Â" ||
      char === "â" ||
      char === "Ÿ" ||
      (codePoint >= 0x80 && codePoint <= 0x9f)
    ) {
      score += 1
    }
  }

  return score
}

const WINDOWS_1252_MAP = new Map<string, number>([
  ["€", 0x80],
  ["‚", 0x82],
  ["ƒ", 0x83],
  ["„", 0x84],
  ["…", 0x85],
  ["†", 0x86],
  ["‡", 0x87],
  ["ˆ", 0x88],
  ["‰", 0x89],
  ["Š", 0x8a],
  ["‹", 0x8b],
  ["Œ", 0x8c],
  ["Ž", 0x8e],
  ["‘", 0x91],
  ["’", 0x92],
  ["“", 0x93],
  ["”", 0x94],
  ["•", 0x95],
  ["–", 0x96],
  ["—", 0x97],
  ["˜", 0x98],
  ["™", 0x99],
  ["š", 0x9a],
  ["›", 0x9b],
  ["œ", 0x9c],
  ["ž", 0x9e],
  ["Ÿ", 0x9f],
])

function encodeWindows1252(value: string) {
  const bytes: number[] = []

  for (const char of value) {
    const mapped = WINDOWS_1252_MAP.get(char)

    if (mapped !== undefined) {
      bytes.push(mapped)
      continue
    }

    const codePoint = char.codePointAt(0) ?? 0

    if (codePoint <= 0xff) {
      bytes.push(codePoint)
      continue
    }

    throw new Error("windows-1252 encoding failed")
  }

  return Buffer.from(bytes)
}

function tryDecodeMojibake(value: string, encoding: "latin1" | "windows-1252") {
  try {
    const source =
      encoding === "windows-1252" ? encodeWindows1252(value) : Buffer.from(value, "latin1")

    return source.toString("utf8")
  } catch {
    return value
  }
}

function normalizeStringValue(value: string) {
  let normalized = value

  for (const [legacy, replacement] of LEGACY_TEXT_REPLACEMENTS) {
    normalized = normalized.replaceAll(legacy, replacement)
  }

  let current = normalized
  let currentScore = countSuspiciousCharacters(current)

  if (currentScore === 0) {
    return current
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const candidates = [
      current,
      tryDecodeMojibake(current, "latin1"),
      tryDecodeMojibake(current, "windows-1252"),
    ]

    let bestCandidate = current
    let bestScore = currentScore

    for (const candidate of candidates) {
      const candidateScore = countSuspiciousCharacters(candidate)

      if (candidateScore < bestScore) {
        bestCandidate = candidate
        bestScore = candidateScore
      }
    }

    current = bestCandidate
    currentScore = bestScore

    if (currentScore === 0) {
      break
    }
  }

  return current
}

function normalizeStorefrontValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeStorefrontValue(item)) as T
  }

  if (isPlainObject(value)) {
    const normalizedObject: Record<string, unknown> = {}

    Object.entries(value).forEach(([key, currentValue]) => {
      normalizedObject[key] = normalizeStorefrontValue(currentValue)
    })

    return normalizedObject as T
  }

  if (typeof value === "string") {
    return normalizeStringValue(value) as T
  }

  return value
}

function mergeWithDefaults<T>(defaults: T, value: unknown): T {
  if (value === undefined || value === null) {
    return defaults
  }

  if (Array.isArray(defaults)) {
    return (Array.isArray(value) ? value : defaults) as T
  }

  if (isPlainObject(defaults) && isPlainObject(value)) {
    const merged: Record<string, unknown> = {
      ...defaults,
    }

    Object.entries(value).forEach(([key, currentValue]) => {
      const defaultValue = merged[key]

      if (defaultValue === undefined) {
        merged[key] = currentValue
        return
      }

      merged[key] = mergeWithDefaults(defaultValue, currentValue)
    })

    return merged as T
  }

  return value as T
}

export function isStorefrontSettingKey(value: string): value is StorefrontSettingKey {
  return value in storefrontSettingDefaults
}

export function isPublicStorefrontSettingKey(
  value: string
): value is PublicStorefrontSettingKey {
  return value in storefrontPublicSettingDefaults
}

export async function getStorefrontSettingValue<T extends StorefrontSettingKey>(
  storefrontModuleService: StorefrontModuleService,
  key: T
): Promise<(typeof storefrontSettingDefaults)[T]> {
  const settings = await storefrontModuleService.listStorefrontSettings({
    key,
  })

  const setting = settings[0]

  if (!setting?.value) {
    return normalizeStorefrontValue(storefrontSettingDefaults[key]) as (typeof storefrontSettingDefaults)[T]
  }

  return normalizeStorefrontValue(
    mergeWithDefaults(storefrontSettingDefaults[key], setting.value)
  ) as (typeof storefrontSettingDefaults)[T]
}

export async function setStorefrontSettingValue<T extends StorefrontSettingKey>(
  storefrontModuleService: StorefrontModuleService,
  key: T,
  value: (typeof storefrontSettingDefaults)[T]
): Promise<(typeof storefrontSettingDefaults)[T]> {
  const normalizedValue = normalizeStorefrontValue(value)
  const existing = await storefrontModuleService.listStorefrontSettings({
    key,
  })

  if (existing[0]?.id) {
    await storefrontModuleService.updateStorefrontSettings({
      selector: { key },
      data: {
        value: normalizedValue as unknown as Record<string, unknown>,
      },
    } as any)
  } else {
    await storefrontModuleService.createStorefrontSettings({
      key,
      value: normalizedValue as unknown as Record<string, unknown>,
    })
  }

  return getStorefrontSettingValue(storefrontModuleService, key)
}

export async function getStorefrontSettingsBundle(
  storefrontModuleService: StorefrontModuleService,
  keys: StorefrontSettingKey[] = Object.keys(
    storefrontSettingDefaults
  ) as StorefrontSettingKey[]
) {
  const entries = await Promise.all(
    keys.map(async (key) => {
      const value = await getStorefrontSettingValue(storefrontModuleService, key)
      return [key, value] as const
    })
  )

  return Object.fromEntries(entries) as {
    [K in StorefrontSettingKey]: (typeof storefrontSettingDefaults)[K]
  }
}
