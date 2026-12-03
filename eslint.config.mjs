import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    // Icons come from one module so each look gets its own version.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/brand/icons.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [{ name: "lucide-react", message: "Import icons from @/components/brand/icons." }] },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "coverage/**", "data/**", "next-env.d.ts"]),
]);
