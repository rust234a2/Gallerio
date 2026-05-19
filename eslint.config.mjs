import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      ".superpowers/**",
      ".worktrees/**",
      "coverage/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "uploads/**"
    ]
  },
  ...nextVitals,
  ...nextTypescript
];

export default eslintConfig;
