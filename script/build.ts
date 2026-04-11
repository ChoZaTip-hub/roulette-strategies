import { build as esbuild } from "esbuild";
import { build as viteBuild } from "vite";
import { rm, readFile, copyFile, mkdir, writeFile } from "fs/promises";
import path from "path";

// server deps to bundle to reduce openat(2) syscalls
// which helps cold start times
const allowlist = [
  "@google/generative-ai",
  "axios",
  "connect-pg-simple",
  "cors",
  "date-fns",
  "drizzle-orm",
  "drizzle-zod",
  "express",
  "express-rate-limit",
  "express-session",
  "jsonwebtoken",
  "memorystore",
  "multer",
  "nanoid",
  "nodemailer",
  "openai",
  "passport",
  "passport-local",
  "pg",
  "stripe",
  "uuid",
  "ws",
  "xlsx",
  "zod",
  "zod-validation-error",
];

async function buildAll() {
  await rm("dist", { recursive: true, force: true });

  console.log("building client...");
  await viteBuild();
  await buildSeoSnapshots();

  console.log("building server...");
  const pkg = JSON.parse(await readFile("package.json", "utf-8"));
  const allDeps = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ];
  const externals = allDeps.filter((dep) => !allowlist.includes(dep));

  await esbuild({
    entryPoints: ["server/index.ts"],
    platform: "node",
    bundle: true,
    format: "cjs",
    outfile: "dist/index.cjs",
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    minify: true,
    external: externals,
    logLevel: "info",
  });

  // connect-pg-simple expects table.sql next to its compiled code.
  // Since we bundle it into dist/index.cjs, copy the SQL file alongside.
  try {
    await copyFile(
      "node_modules/connect-pg-simple/table.sql",
      "dist/table.sql",
    );
  } catch (err) {
    console.warn(
      "Warning: could not copy connect-pg-simple/table.sql to dist:",
      err,
    );
  }
}

async function buildSeoSnapshots() {
  const distPublic = path.resolve(process.cwd(), "dist", "public");
  const indexPath = path.resolve(distPublic, "index.html");
  const baseHtml = await readFile(indexPath, "utf-8");
  const botRoot = path.resolve(distPublic, "__prerender");

  const pages = [
    {
      route: "/",
      title: "SpinStrategy Premium — Roulette Strategy Platform",
      description:
        "SpinStrategy Premium helps players use structured roulette strategies, track progress, and improve discipline in every session.",
      heading: "SpinStrategy Premium",
      intro:
        "Professional roulette strategy platform with transparent session progress, strategy cards, and multilingual support.",
    },
    {
      route: "/how-to-play",
      title: "How To Use SpinStrategy — Step-by-Step Guide",
      description:
        "Learn how to buy strategies, start game sessions, follow recommended numbers, and track wins in SpinStrategy.",
      heading: "How To Use SpinStrategy",
      intro:
        "Step-by-step onboarding to start using strategy sessions, progress tracking, and responsible bankroll flow.",
    },
    {
      route: "/rules",
      title: "SpinStrategy Rules — Platform Terms and Gameplay Rules",
      description:
        "Read SpinStrategy platform rules, responsible usage notes, and gameplay limitations before starting sessions.",
      heading: "SpinStrategy Rules",
      intro:
        "Platform and gameplay rules for transparent and consistent strategy usage.",
    },
    {
      route: "/contacts",
      title: "SpinStrategy Contacts — Support and Questions",
      description:
        "Contact SpinStrategy support for platform questions, access issues, and strategy-related assistance.",
      heading: "SpinStrategy Contacts",
      intro:
        "Support channel for account, platform, and strategy usage questions.",
    },
    {
      route: "/tariffs",
      title: "SpinStrategy Pricing — Strategy Prices",
      description:
        "View current prices for active roulette strategies on SpinStrategy before you register.",
      heading: "Strategy pricing",
      intro:
        "Public list of on-sale strategies and units pricing; matches the in-app Strategies catalog.",
    },
    {
      route: "/legal/privacy",
      title: "SpinStrategy Privacy Policy",
      description:
        "Review SpinStrategy privacy policy, data handling practices, and user rights.",
      heading: "Privacy Policy",
      intro: "Data processing, storage, and user privacy commitments.",
    },
    {
      route: "/legal/terms",
      title: "SpinStrategy Terms of Service",
      description:
        "Read SpinStrategy terms of service and legal conditions for using the platform.",
      heading: "Terms of Service",
      intro: "Legal terms and user obligations for platform access and usage.",
    },
    {
      route: "/legal/disclaimer",
      title: "SpinStrategy Disclaimer",
      description:
        "Read the SpinStrategy disclaimer about risk, responsibility, and strategy guidance limitations.",
      heading: "Disclaimer",
      intro: "Important risk and responsibility information before using the platform.",
    },
  ] as const;

  for (const page of pages) {
    const normalizedRoute = page.route === "/" ? "/" : `${page.route.replace(/\/$/, "")}/`;
    const canonical = `https://spin-strategy.io${normalizedRoute}`;
    const withMeta = baseHtml
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${page.title}</title>`)
      .replace(/<meta name="description" content="[\s\S]*?" \/>/i, `<meta name="description" content="${page.description}" />`)
      .replace(
        /<meta property="og:title" content="[\s\S]*?" \/>/i,
        `<meta property="og:title" content="${page.title}" />`,
      )
      .replace(
        /<meta property="og:description" content="[\s\S]*?" \/>/i,
        `<meta property="og:description" content="${page.description}" />`,
      );

    const html = withMeta.replace(
      "</head>",
      `    <link rel="canonical" href="${canonical}" />\n    <meta property="og:url" content="${canonical}" />\n  </head>`,
    ).replace(
      '<div id="root"></div>',
      `<div id="root"></div><noscript><main><h1>${page.heading}</h1><p>${page.intro}</p></main></noscript>`,
    );
    const botHtml = withMeta.replace(
      "</head>",
      `    <link rel="canonical" href="${canonical}" />\n    <meta property="og:url" content="${canonical}" />\n  </head>`,
    ).replace(
      '<div id="root"></div>',
      `<div id="root"><main><h1>${page.heading}</h1><p>${page.intro}</p></main></div>`,
    );

    const outDir = page.route === "/" ? distPublic : path.resolve(distPublic, page.route.slice(1));
    await mkdir(outDir, { recursive: true });
    await writeFile(path.resolve(outDir, "index.html"), html, "utf-8");

    const botDir = page.route === "/" ? path.resolve(botRoot, "home") : path.resolve(botRoot, page.route.slice(1));
    await mkdir(botDir, { recursive: true });
    await writeFile(path.resolve(botDir, "index.html"), botHtml, "utf-8");
  }
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
