import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    // Test dosyaları eklenene kadar verify hattının yeşil kalması için; ilk test eklendiğinde kaldırılabilir.
    passWithNoTests: true,
  },
});
