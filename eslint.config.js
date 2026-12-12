import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": "warn",
    },
  },
  {
    // Inside src/, import across folders with "@/..." and siblings with "./...".
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../*"],
              message: 'Use the "@/..." alias for imports outside the current folder.',
            },
          ],
        },
      ],
    },
  },
  {
    // Generated Chakra UI snippets (`npx @chakra-ui/cli snippet add`) export hooks
    // and constants next to components by design; keep them as generated.
    files: ["src/shared/components/ui/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },
  { ignores: ["dist/"] }
);
