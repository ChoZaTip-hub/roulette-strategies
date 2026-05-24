import express, { type Express } from "express";
import fs from "fs";
import path from "path";

export function serveStatic(app: Express) {
  // Prefer cwd so "npm start" from project root always finds dist/public
  const distPath = path.resolve(process.cwd(), "dist", "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `[static] FATAL: build folder missing: ${distPath} (cwd=${process.cwd()}). Run npm run build on the server / check Render build output.`,
    );
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(
    express.static(distPath, {
      maxAge: "1y",
      immutable: true,
      setHeaders(res, filePath) {
        if (filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      },
    }),
  );

  const BOT_UA_RE = /googlebot|bingbot|yandex|duckduckbot|baiduspider|slurp|facebookexternalhit|twitterbot|linkedinbot|applebot|whatsapp/i;
  const prerenderRoutes = new Set([
    "/",
    "/how-to-play",
    "/how-to-play/",
    "/rules",
    "/rules/",
    "/contacts",
    "/contacts/",
    "/legal/privacy",
    "/legal/privacy/",
    "/legal/terms",
    "/legal/terms/",
    "/legal/disclaimer",
    "/legal/disclaimer/",
  ]);

  app.use("/{*splat}", (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path.startsWith("/api")) return next();
    if (/\.[a-zA-Z0-9]+$/.test(req.path)) return next();
    const ua = String(req.headers["user-agent"] || "");
    if (!BOT_UA_RE.test(ua)) return next();
    if (!prerenderRoutes.has(req.path)) return next();

    const normalizedPath = req.path === "/" ? "home" : req.path.replace(/^\/+|\/+$/g, "");
    const prerenderPath = path.resolve(distPath, "__prerender", normalizedPath, "index.html");
    if (fs.existsSync(prerenderPath)) {
      return res.sendFile(prerenderPath);
    }
    return next();
  });

  // Normalize accidental trailing-slash access for static SEO files.
  app.get("/sitemap.xml/", (_req, res) => {
    res.redirect(301, "/sitemap.xml");
  });
  app.get("/robots.txt/", (_req, res) => {
    res.redirect(301, "/robots.txt");
  });

  // fall through to index.html for any non-API route (SPA routing)
  app.use("/{*splat}", (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path.startsWith("/api")) {
      return next();
    }
    // Do not return SPA HTML for missing static assets like /og-image.png.
    if (/\.[a-zA-Z0-9]+$/.test(req.path)) {
      return next();
    }
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
