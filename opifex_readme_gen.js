#!/usr/bin/env node
const readline = require("readline");
const fs = require("fs");
const path = require("path");

// ─────────────────────────────────────────────────────────
//   OPİFEX README GEN - README, SVG Önizleme & LICENSE CLI
//   https://opifex.com.tr/
// ─────────────────────────────────────────────────────────

const THEMES = {
  mor: {
    name: "Opifex Mor",
    accent1: "#c084fc",
    accent2: "#a855f7",
    accent3: "#7c3aed",
    glow: "#8b5cf6",
    border: "#4c3575",
    badge: "8B5CF6",
  },
  mavi: {
    name: "Okyanus Mavi",
    accent1: "#60a5fa",
    accent2: "#3b82f6",
    accent3: "#2563eb",
    glow: "#3b82f6",
    border: "#1e3a8a",
    badge: "3B82F6",
  },
  yesil: {
    name: "Matrix Yeşil",
    accent1: "#4ade80",
    accent2: "#22c55e",
    accent3: "#16a34a",
    glow: "#22c55e",
    border: "#14532d",
    badge: "22C55E",
  },
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

let rlClosed = false;
const lineQueue = [];
const lineWaiters = [];

rl.on("line", (line) => {
  if (lineWaiters.length > 0) {
    lineWaiters.shift()(line);
  } else {
    lineQueue.push(line);
  }
});

rl.on("close", () => {
  rlClosed = true;
  while (lineWaiters.length > 0) {
    lineWaiters.shift()("");
  }
});

function ask(question) {
  process.stdout.write(question);
  if (lineQueue.length > 0) return Promise.resolve(lineQueue.shift());
  if (rlClosed) return Promise.resolve("");
  return new Promise((resolve) => lineWaiters.push(resolve));
}

function clear() {
  if (process.stdout.isTTY) process.stdout.write("\x1b[2J\x1b[0f");
}

function banner() {
  clear();
  console.log("\x1b[95m");
  console.log("  ╔════════════════════════════════════════════════════╗");
  console.log("  ║                                                    ║");
  console.log("  ║     ██████╗ ██████╗ ██╗███████╗███████╗██╗  ██╗    ║");
  console.log("  ║    ██╔═══██╗██╔══██╗██║██╔════╝██╔════╝╚██╗██╔╝    ║");
  console.log("  ║    ██║   ██║██████╔╝██║█████╗  █████╗   ╚███╔╝     ║");
  console.log("  ║    ██║   ██║██╔═══╝ ██║██╔══╝  ██╔══╝   ██╔██╗     ║");
  console.log("  ║    ╚██████╔╝██║     ██║██║     ███████╗██╔╝ ██╗    ║");
  console.log("  ║     ╚═════╝ ╚═╝     ╚═╝╚═╝     ╚══════╝╚═╝  ╚═╝    ║");
  console.log("  ║                                                    ║");
  console.log("  ║                R E A D M E   G E N                 ║");
  console.log("  ║       GitHub README, SVG & LICENSE Oluşturucu      ║");
  console.log("  ║                                                    ║");
  console.log("  ╚════════════════════════════════════════════════════╝");
  console.log("\x1b[0m");
}

function escapeXmlNbsp(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/ /g, "&#160;");
}

function padCenter(text, width) {
  const clean = String(text).slice(0, width);
  const totalPad = Math.max(0, width - clean.length);
  const left = Math.floor(totalPad / 2);
  const right = totalPad - left;
  return " ".repeat(left) + clean + " ".repeat(right);
}

function buildPreviewSvg({ title, subtitle, runCmd, theme, demoLines }) {
  const boxInner = 52;
  const headerLines = [
    "  ╔" + "═".repeat(boxInner) + "╗",
    "  ║" + " ".repeat(boxInner) + "║",
    "  ║" + padCenter(title.toUpperCase(), boxInner) + "║",
    "  ║" + padCenter(subtitle, boxInner) + "║",
    "  ║" + " ".repeat(boxInner) + "║",
    "  ╚" + "═".repeat(boxInner) + "╝",
  ];

  const textElems = [];
  let y = 96;
  headerLines.forEach((line, idx) => {
    const fill = idx === 2 ? "url(#bannerGrad)" : idx === 3 ? "#e2e8f0" : "url(#bannerGrad)";
    textElems.push(
      `    <text x="54" y="${y}" fill="${fill}" style="white-space: pre;">${escapeXmlNbsp(line)}</text>`
    );
    y += 20;
  });

  y += 18;
  textElems.push(
    `    <text x="54" y="${y}" fill="#38bdf8" style="white-space: pre;">${escapeXmlNbsp("  $ " + runCmd)}</text>`
  );
  y += 28;

  for (const line of demoLines) {
    const color = line.startsWith("[✓]")
      ? "#4ade80"
      : line.startsWith("[!]")
      ? "#f87171"
      : line.startsWith("[*]")
      ? "#facc15"
      : "#cbd5e1";
    textElems.push(
      `    <text x="54" y="${y}" fill="${color}" style="white-space: pre;">${escapeXmlNbsp("  " + line)}</text>`
    );
    y += 22;
  }

  const height = Math.max(380, y + 48);
  const winHeight = height - 48;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${height}" viewBox="0 0 960 ${height}">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b0c12"/>
      <stop offset="50%" stop-color="#12101f"/>
      <stop offset="100%" stop-color="#0b0c12"/>
    </linearGradient>
    <radialGradient id="topGlow" cx="50%" cy="0%" r="70%">
      <stop offset="0%" stop-color="${theme.glow}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${theme.glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bannerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.accent1}"/>
      <stop offset="50%" stop-color="${theme.accent2}"/>
      <stop offset="100%" stop-color="${theme.accent3}"/>
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="112%">
      <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#000000" flood-opacity="0.6"/>
    </filter>
  </defs>

  <rect width="960" height="${height}" rx="14" fill="url(#bgGrad)"/>
  <rect width="960" height="${height}" rx="14" fill="url(#topGlow)"/>

  <g filter="url(#shadow)">
    <rect x="28" y="24" width="904" height="${winHeight}" rx="12" fill="#11121c" stroke="${theme.border}" stroke-width="1.5"/>
    <path d="M29 36 a11 11 0 0 1 11 -11 h880 a11 11 0 0 1 11 11 v26 h-902 z" fill="#181928"/>
    <line x1="29" y1="62" x2="931" y2="62" stroke="${theme.border}" stroke-width="1"/>
    <circle cx="52" cy="44" r="6" fill="#ef4444"/>
    <circle cx="72" cy="44" r="6" fill="#f59e0b"/>
    <circle cx="92" cy="44" r="6" fill="#22c55e"/>
    <text x="480" y="48" text-anchor="middle" fill="#94a3b8" font-family="'Cascadia Mono', 'JetBrains Mono', Consolas, ui-monospace, monospace" font-size="13">${escapeXmlNbsp(title + " — " + runCmd)}</text>
  </g>

  <g font-family="'Cascadia Mono', 'JetBrains Mono', Consolas, ui-monospace, monospace" font-size="13.5" style="white-space: pre;">
${textElems.join("\n")}
  </g>
</svg>
`;
}

function buildMitLicense(author) {
  const year = new Date().getFullYear();
  return `MIT License

Copyright (c) ${year} ${author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
}

function buildReadme({ title, subtitle, stack, runCmd, installCmd, author, website, features, theme }) {
  const badges = [];
  for (const tech of stack) {
    const clean = tech.trim();
    if (!clean) continue;
    const encoded = encodeURIComponent(clean);
    badges.push(`![${clean}](https://img.shields.io/badge/${encoded}-${theme.badge}?style=for-the-badge)`);
  }
  badges.push(`![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)`);
  if (website) {
    const host = website.replace(/^https?:\/\//, "").replace(/\/$/, "");
    badges.push(
      `[![Website](https://img.shields.io/badge/Web-${encodeURIComponent(host)}-7C3AED?style=for-the-badge)](${website})`
    );
  }

  const featureBullets = features.map((f) => `- **${f}**`).join("\n");

  const footer = website
    ? `\n---\n\n<div align="center">\n\n⚡ **[${author}](${website})** tarafından geliştirildi · Daha fazla proje için **[${website.replace(/^https?:\/\//, "").replace(/\/$/, "")}](${website})**\n\n</div>\n`
    : "";

  return `<div align="center">

# ${title}

**${subtitle}**

${badges.join("\n")}

</div>

---

## Önizleme

<div align="center">
  <img src="preview.svg" alt="${title} Önizleme" width="100%" />
</div>

## Özellikler

${featureBullets}

## Kurulum & Çalıştırma

\`\`\`bash
${installCmd ? installCmd + "\n" : ""}${runCmd}
\`\`\`

## Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.
${footer}`;
}

async function main() {
  banner();

  const outArgIdx = process.argv.indexOf("--out");
  const outDir =
    outArgIdx !== -1 && process.argv[outArgIdx + 1]
      ? path.resolve(process.argv[outArgIdx + 1])
      : process.cwd();

  console.log(`\x1b[93m  [*] Çıktı klasörü: ${outDir}\x1b[0m\n`);

  const title =
    (await ask("\x1b[96m  [>] Proje Başlığı [OPİFEX APP]: \x1b[0m")).trim() ||
    "OPİFEX APP";
  const subtitle =
    (
      await ask(
        "\x1b[96m  [>] Kısa Açıklama [Hızlı ve modern CLI aracı]: \x1b[0m"
      )
    ).trim() || "Hızlı ve modern CLI aracı";
  const stackRaw =
    (
      await ask(
        "\x1b[96m  [>] Teknolojiler (virgülle) [Node.js 22+, Zero Deps]: \x1b[0m"
      )
    ).trim() || "Node.js 22+, Zero Deps";
  const installCmd = (
    await ask("\x1b[96m  [>] Kurulum komutu (opsiyonel, ör. npm install): \x1b[0m")
  ).trim();
  const runCmd =
    (await ask("\x1b[96m  [>] Çalıştırma komutu [node index.js]: \x1b[0m")).trim() ||
    "node index.js";
  const author =
    (await ask("\x1b[96m  [>] Geliştirici / Marka [Opifex]: \x1b[0m")).trim() ||
    "Opifex";
  const website =
    (
      await ask("\x1b[96m  [>] Website URL [https://opifex.com.tr/]: \x1b[0m")
    ).trim() || "https://opifex.com.tr/";

  console.log("\n  \x1b[95m[1]\x1b[0m Opifex Mor  \x1b[94m[2]\x1b[0m Okyanus Mavi  \x1b[92m[3]\x1b[0m Matrix Yeşil");
  const themeChoice =
    (await ask("\x1b[96m  [>] Tema seçimi (1/2/3) [1]: \x1b[0m")).trim() || "1";
  const theme =
    themeChoice === "2"
      ? THEMES.mavi
      : themeChoice === "3"
      ? THEMES.yesil
      : THEMES.mor;

  const featuresRaw = (
    await ask(
      "\x1b[96m  [>] Özellikler (virgülle) [Hızlı çalışma, Sıfır bağımlılık, Temiz CLI arayüzü]: \x1b[0m"
    )
  ).trim();
  const features = (
    featuresRaw || "Hızlı çalışma, Sıfır bağımlılık, Temiz CLI arayüzü"
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const demoLines = [
    "[*] Başlatılıyor...",
    `[✓] ${title} hazır!`,
    "[✓] Tüm modüller başarıyla yüklendi.",
    "[*] Çıkmak için Ctrl+C basın.",
  ];

  fs.mkdirSync(outDir, { recursive: true });

  const svgPath = path.join(outDir, "preview.svg");
  const readmePath = path.join(outDir, "README.md");
  const licensePath = path.join(outDir, "LICENSE");

  fs.writeFileSync(
    svgPath,
    buildPreviewSvg({ title, subtitle, runCmd, theme, demoLines }),
    "utf8"
  );
  fs.writeFileSync(
    readmePath,
    buildReadme({
      title,
      subtitle,
      stack: stackRaw.split(","),
      runCmd,
      installCmd,
      author,
      website,
      features,
      theme,
    }),
    "utf8"
  );
  fs.writeFileSync(licensePath, buildMitLicense(author), "utf8");

  console.log("\n\x1b[92m  [✓] Dosyalar başarıyla oluşturuldu:\x1b[0m");
  console.log(`      - ${readmePath}`);
  console.log(`      - ${svgPath}`);
  console.log(`      - ${licensePath}\n`);

  rl.close();
}

main().catch((err) => {
  console.error("\x1b[91m  [!] Hata:\x1b[0m", err.message);
  process.exit(1);
});
