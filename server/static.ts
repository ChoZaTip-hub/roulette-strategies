import express, { type Express } from "express";
import fs from "fs";
import path from "path";

const META_TAGS = `
  <meta name="description" content="Automate your roulette strategy with real-time number recommendations and data-driven insights." />
  <meta property="og:title" content="SpinStrategy Premium — Professional Roulette Strategy Platform" />
  <meta property="og:description" content="Automate your roulette strategy with real-time number recommendations and data-driven insights." />
  <meta property="og:image" content="https://spin-strategy.io/og-image.png" />
  <meta property="og:url" content="https://spin-strategy.io" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="SpinStrategy Premium" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="SpinStrategy Premium" />
  <meta name="twitter:description" content="Automate your roulette strategy with real-time number recommendations and data-driven insights." />
  <meta name="twitter:image" content="https://spin-strategy.io/og-image.png" />
`;

export function serveStatic(app: Express) {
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

  app.get("/sitemap.xml/", (_req, res) => {
    res.redirect(301, "/sitemap.xml");
  });
  app.get("/robots.txt/", (_req, res) => {
    res.redirect(301, "/robots.txt");
  });

  app.get("/{*splat}", (req, res, next) => {
    if (req.path.startsWith("/api")) {
      return next();
    }
    if (/\.[a-zA-Z0-9]+$/.test(req.path)) {
      return next();
    }

    // Inject meta tags into index.html
    const indexPath = path.resolve(distPath, "index.html");
    let html = fs.readFileSync(indexPath, "utf-8");
    html = html.replace("</head>", `${META_TAGS}</head>`);
    res.setHeader("Content-Type", "text/html");
    res.send(html);
  });
}