"use client"

import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { useEffect } from "react"

import logoUrl from "../assets/logo.png"

export const config = defineWidgetConfig({
  zone: "login.before",
})

export default function LoginBrandingWidget() {
  useEffect(() => {
    const replacements = new Map<string, string>([
      ["Welcome to Medusa", "Kaymak Yo\u011furt'a Ho\u015f Geldiniz"],
      ["Welcome back", "Kaymak Yo\u011furt'a Ho\u015f Geldiniz"],
      ["Welcome back!", "Kaymak Yo\u011furt'a Ho\u015f Geldiniz"],
      ["Welcome to Medusa Admin", "Kaymak Yo\u011furt'a Ho\u015f Geldiniz"],
    ])

    const applyReplacements = () => {
      document.querySelectorAll("h1, h2, p, span, div").forEach((element) => {
        const text = element.textContent?.trim()

        if (!text) {
          return
        }

        const replacement = replacements.get(text)

        if (replacement) {
          element.textContent = replacement
        }
      })
    }

    applyReplacements()

    const observer = new MutationObserver(() => {
      applyReplacements()
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <>
      <style>{`
        .bg-ui-bg-subtle .m-4 > .bg-ui-button-neutral.shadow-buttons-neutral {
          display: none !important;
        }

        .bg-ui-bg-subtle .m-4 > .mb-4.flex.flex-col.items-center {
          display: none !important;
        }
      `}</style>
      <div className="mb-2 flex w-full flex-col items-center justify-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt="Kaymak Yo\u011furt"
          className="h-auto max-h-16 w-auto object-contain"
        />
        <p className="text-center text-xl font-semibold text-ui-fg-base">
          {"Kaymak Yo\u011furt'a Ho\u015f Geldiniz"}
        </p>
      </div>
    </>
  )
}
