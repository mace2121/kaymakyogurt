import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kaymak Yoğurt",
    short_name: "Kaymak",
    description:
      "Doğal yoğurt, peynir ve kahvaltılık ürünler için mobil uyumlu e-ticaret deneyimi.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f0e7",
    theme_color: "#111111",
    lang: "tr-TR",
    icons: [
      {
        src: "/logo.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
