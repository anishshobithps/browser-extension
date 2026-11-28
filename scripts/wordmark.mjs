import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const FONT = path.resolve(
  "node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
);
const OUT = path.resolve("docs");

const THEMES = {
  light: { ink: "oklch(0.141 0.005 285.823)", brand: "oklch(0.58 0.14 155)" },
  dark: { ink: "oklch(0.985 0 0)", brand: "oklch(0.72 0.15 155)" },
};

const svg = (font, { ink, brand }) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300" viewBox="0 0 1200 300" role="img" aria-labelledby="title">
  <title id="title">New Tab</title>
  <style>
    @font-face { font-family: "Wordmark"; font-weight: 200 800; src: url(data:font/woff2;base64,${font}) format("woff2"); }
    text { font-family: "Wordmark", ui-sans-serif, system-ui, sans-serif; font-size: 132px; font-weight: 700; }
  </style>
  <g transform="translate(135.9 74.7) scale(2.32)" fill="${ink}">
    <polygon points="32,4 48,60 40.5,60 32,14 23.5,60 16,60"/>
    <rect x="18" y="36" width="11" height="5" rx="2.5"/>
    <rect x="35" y="36" width="11" height="5" rx="2.5"/>
  </g>
  <text x="307" y="171" textLength="720" lengthAdjust="spacing" fill="${ink}">NEW TAB</text>
  <rect x="309" y="205" width="716" height="9" rx="4.5" fill="${brand}"/>
</svg>
`;

const font = (await readFile(FONT)).toString("base64");
await mkdir(OUT, { recursive: true });
for (const [name, colors] of Object.entries(THEMES)) {
  await writeFile(path.join(OUT, `wordmark-${name}.svg`), svg(font, colors));
}
