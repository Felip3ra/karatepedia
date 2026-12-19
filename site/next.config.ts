import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // PGlite (Postgres em WebAssembly, usado no desenvolvimento) carrega seus próprios arquivos .wasm.
  serverExternalPackages: ["@electric-sql/pglite"],
  // As migrações e o conteúdo são lidos do disco em tempo de execução.
  outputFileTracingIncludes: { "/**": ["./drizzle/**/*", "./data/content/**/*"] },
  turbopack: {
    root: path.resolve("."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
