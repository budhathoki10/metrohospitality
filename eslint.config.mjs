import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // react-three-fiber code mutates three.js objects (cameras, materials,
    // instance matrices) inside useFrame, outside React's render. That is the
    // library's intended model, and the React Compiler's immutability rule
    // cannot tell it apart from mutating props during render.
    files: ["src/components/discover/**"],
    rules: { "react-hooks/immutability": "off" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "playwright-report/**", "test-results/**", "qa/**", ".next-dev/**", "docs/archive/**", "blender/**", "public/draco/**"]),
]);
