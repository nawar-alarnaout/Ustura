import type { MetadataRoute } from "next";

/**
 * Web App Manifest — makes Ustura installable as a PWA and is the source of
 * truth for the Android TWA (name, icons, theme). Served at /manifest.webmanifest.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ustura — Find & Book Barbers",
    short_name: "Ustura",
    description:
      "Discover top-rated barbers near you and book your next appointment in seconds.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0c0a08",
    theme_color: "#0c0a08",
    lang: "en",
    dir: "ltr",
    categories: ["lifestyle", "business"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
