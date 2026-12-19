// https://www.jeasx.dev/configuration
//
// This file provides sensible defaults for various options.
// Feel free to customize them to suit your project's needs.

import querystring from "node:querystring";

export default {
  /** @type {() => import("esbuild").BuildOptions} */
  ESBUILD_SERVER_OPTIONS: () => ({
    // Timestamp used for cache busting (see `src/components/Layout.jsx`).
    define: { "process.env.BUILD_ID": `"${Date.now().toString(36)}"` },
    // Load SVG files as strings (see `src/loader.d.ts`).
    loader: { ".svg": "text" },
    // Create sourcemaps for debugging only in development.
    sourcemap: process.env.NODE_ENV === "development" && "inline",
  }),

  /** @type {() => import("esbuild").BuildOptions} */
  ESBUILD_BROWSER_OPTIONS: () => ({
    // Emit fonts as files with content-hashed names (see `src/browser/index.css`).
    loader: { ".woff2": "file" },
  }),

  /** @type {() => import("bun").BuildConfig} */
  BUN_SERVER_OPTIONS: () => ({
    // Timestamp used for cache busting (see `src/components/Layout.jsx`).
    define: { "process.env.BUILD_ID": `"${Date.now().toString(36)}"` },
    // Load SVG files as strings (see `src/loader.d.ts`).
    loader: { ".svg": "text" },
    // Create sourcemaps for debugging only in development.
    sourcemap: process.env.NODE_ENV === "development" && "inline",
  }),

  /** @type {() => import("bun").BuildConfig} */
  BUN_BROWSER_OPTIONS: () => ({
    // Emit fonts as files with content-hashed names (see `src/browser/index.css`).
    loader: { ".woff2": "file" },
  }),

  /** @type {(fastify: import("fastify").FastifyInstance) => import("fastify").FastifyInstance} */
  FASTIFY_SERVER: (fastify) =>
    fastify
      // Fastify's default error handler sends the raw error message,
      // which can leak internal details.
      .setErrorHandler((error, request, _reply) => {
        request.log.error(error);
        return new Response(
          process.env.NODE_ENV === "development"
            ? `Internal Server Error: ${error.stack || error.message}`
            : "Sorry, we couldn't process your request due to an unexpected error. Please try again in a moment.",
          {
            status: 500,
          },
        );
      })
      // Required only if you want to process form submissions via POST requests.
      .addContentTypeParser(
        "application/x-www-form-urlencoded",
        { parseAs: "string" },
        async (_request, body) => querystring.parse(body),
      ),

  /** @type {() => import("fastify").FastifyServerOptions} */
  FASTIFY_SERVER_OPTIONS: () => ({
    // Log only errors in development to keep the console quiet.
    logger: {
      level: process.env.NODE_ENV === "development" ? "error" : "info",
    },
  }),

  /** @type {() => import("@fastify/send").SendOptions} */
  FASTIFY_SEND_OPTIONS: () => ({
    // Generate caching headers for static files.
    maxAge: process.env.NODE_ENV === "development" ? 0 : "365d",
  }),
};
