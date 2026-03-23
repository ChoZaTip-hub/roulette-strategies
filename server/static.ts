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

  app.use(express.static(distPath));

  // Normalize accidental trailing-slash access for static SEO files.
  app.get("/sitemap.xml/", (_req, res) => {
    res.redirect(301, "/sitemap.xml");
  });
  app.get("/robots.txt/", (_req, res) => {
    res.redirect(301, "/robots.txt");
  });

  // fall through to index.html for any non-API route (SPA routing)
  app.get("/{*splat}", (req, res, next) => {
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
