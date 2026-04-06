import { randomUUID } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

type UploadBody = {
  dataUrl?: string
  fileName?: string
  fileBaseName?: string
}

const MIME_EXTENSION_MAP: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/x-webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
}

const FILE_EXTENSION_MAP: Record<string, string> = {
  jpg: "jpg",
  jpeg: "jpg",
  png: "png",
  webp: "webp",
  gif: "gif",
  svg: "svg",
}

function normalizeFileNamePart(value?: string) {
  return (value || "gorsel")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
}

function readHeaderValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function decodeHeaderValue(value?: string) {
  if (!value) {
    return ""
  }

  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function getExtensionFromMimeType(mimeType?: string) {
  return mimeType ? MIME_EXTENSION_MAP[mimeType.split(";")[0].trim()] : undefined
}

function getExtensionFromFileName(fileName?: string) {
  if (!fileName) {
    return undefined
  }

  const extension = fileName.split(".").pop()?.toLowerCase()

  return extension ? FILE_EXTENSION_MAP[extension] : undefined
}

function parseDataUrl(dataUrl?: string) {
  if (!dataUrl) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Yüklenecek görsel bulunamadı.")
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/)

  if (!match) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Geçersiz görsel verisi gönderildi."
    )
  }

  const [, mimeType, base64Payload] = match
  const extension = MIME_EXTENSION_MAP[mimeType]

  if (!extension) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Sadece JPG, PNG, WEBP, GIF ve SVG dosyaları yüklenebilir."
    )
  }

  const buffer = Buffer.from(base64Payload, "base64")

  if (!buffer.length) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Görsel dosyası boş görünüyor.")
  }

  if (buffer.length > 5 * 1024 * 1024) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Görsel boyutu 5 MB sınırını aşıyor."
    )
  }

  return {
    buffer,
    extension,
  }
}

async function readRequestBuffer(req: MedusaRequest) {
  if (Buffer.isBuffer(req.body)) {
    return req.body
  }

  if (typeof req.body === "string") {
    return Buffer.from(req.body)
  }

  const chunks: Buffer[] = []

  for await (const chunk of req as unknown as AsyncIterable<Buffer | string>) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }

  return Buffer.concat(chunks)
}

async function parseBinaryUpload(req: MedusaRequest<UploadBody>) {
  const mimeType = readHeaderValue(req.headers["content-type"])
  const rawFileName = decodeHeaderValue(readHeaderValue(req.headers["x-upload-file-name"]))
  const extension = getExtensionFromMimeType(mimeType) ?? getExtensionFromFileName(rawFileName)

  if (!extension) {
    return null
  }

  const buffer = await readRequestBuffer(req)

  if (!buffer.length) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Görsel dosyası boş görünüyor.")
  }

  if (buffer.length > 5 * 1024 * 1024) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Görsel boyutu 5 MB sınırını aşıyor."
    )
  }

  return {
    buffer,
    extension,
    fileBaseName: normalizeFileNamePart(
      decodeHeaderValue(readHeaderValue(req.headers["x-upload-base-name"])) ||
        rawFileName
    ),
  }
}

export async function POST(
  req: MedusaRequest<UploadBody>,
  res: MedusaResponse
) {
  const binaryUpload = await parseBinaryUpload(req)
  const { buffer, extension } = binaryUpload ?? parseDataUrl(req.body.dataUrl)
  const fileBaseName =
    binaryUpload?.fileBaseName ??
    normalizeFileNamePart(req.body.fileBaseName || req.body.fileName)
  const uploadsDir = path.resolve(process.cwd(), "..", "storefront", "public", "uploads")
  const fileName = `${fileBaseName || "gorsel"}-${randomUUID()}.${extension}`

  await mkdir(uploadsDir, { recursive: true })
  await writeFile(path.join(uploadsDir, fileName), buffer)

  res.status(200).json({
    src: `/uploads/${fileName}`,
  })
}
