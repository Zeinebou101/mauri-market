import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";

const eslintConfig = defineConfig([
  js.configs.recommended,
  ...tseslint.configs.recommended,
  globalIgnores([
    // Generated or build output, not our code:
    "dist/**",
    "node_modules/**",
    "src/prisma/contract.d.ts",
  ]),
]);

export default eslintConfig;