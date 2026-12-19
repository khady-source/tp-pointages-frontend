import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Le front tourne sur http://localhost:5173.
// Tout ce qui est envoyé à /graphql est transmis à l'API (dépôt tp-pointages-backend).
// Par défaut l'API est sur http://localhost:4000 ; on peut changer avec API_URL dans .env.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        "/graphql": {
          target: env.API_URL || "http://localhost:4000",
          rewrite: () => "/",
        },
      },
    },
  };
});
