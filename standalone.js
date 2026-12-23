import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const { outputFiles } = await build({
  entryPoints: ["src/start.ts"],
  bundle: true,
  minify: true,
  write: false,
  outdir: "standalone",
  loader: { ".woff2": "dataurl" },
  define: {
    "import.meta.env.PROD": "false",
    "import.meta.env.DEV": "false",
    "import.meta.env.VITE_ADMOB_REWARDED_ID": "undefined",
    "process.env.NODE_ENV": '"production"',
  },
});
const code = (ext) => outputFiles.find((x) => x.path.endsWith(ext)).text;
const html = readFileSync("index.html", "utf8")
  .replace(
    "./shop.svg",
    "data:image/svg+xml;base64," +
      readFileSync("public/shop.svg").toString("base64"),
  )
  .replace("</head>", () => "<style>" + code("css") + "</style></head>")
  .replace(/<script.*?<\/script>/, () => "<script>" + code("js") + "</script>");
writeFileSync("Souq-Omdurman.html", html);
