import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * Regra de dependência da Clean Architecture: as camadas de dentro não conhecem as de fora.
 *   domain  <-  application  <-  infrastructure / composition  <-  app, components, lib (apresentação)
 */
const layer = (files, forbidden, message) => ({
  files,
  rules: {
    "no-restricted-imports": ["error", { patterns: [{ group: forbidden, message }] }],
  },
});

const outer = ["@/app/*", "@/components/*", "@/lib/*", "@/composition/*"];
const frameworks = ["next", "next/*", "react", "react-dom", "drizzle-orm", "drizzle-orm/*", "postgres", "@electric-sql/*"];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  layer(
    ["src/domain/**"],
    ["@/application/*", "@/infrastructure/*", ...outer, ...frameworks],
    "O domínio é puro: não depende de outras camadas nem de frameworks.",
  ),
  layer(
    ["src/application/**"],
    ["@/infrastructure/*", ...outer, ...frameworks],
    "A aplicação depende só do domínio e das suas portas (interfaces).",
  ),
  layer(
    ["src/infrastructure/**"],
    outer,
    "A infraestrutura implementa as portas da aplicação; não conhece a apresentação.",
  ),
  layer(
    ["src/app/**", "src/components/**"],
    ["@/infrastructure/*"],
    "A apresentação chama casos de uso (via @/lib/content), nunca a infraestrutura direto.",
  ),
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
