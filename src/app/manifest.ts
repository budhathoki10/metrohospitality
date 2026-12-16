import type { MetadataRoute } from "next";
import { seo } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Metro Hospitality",
    short_name: "Metro",
    description: seo.description,
    start_url: "/",
    display: "browser",
    background_color: "#f4f4f5",
    theme_color: "#0a2257",
    icons: [
      { src: "/icon.png", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
