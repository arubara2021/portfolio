import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#050507" />
  <rect x="40.5" y="40.5" width="1119" height="549" fill="none" stroke="#232329" />

  <rect x="80" y="83" width="12" height="12" fill="#8E0CD4" />
  <text x="108" y="95" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" letter-spacing="4.2">ARUN KUMAR</text>
  <text x="1120" y="95" text-anchor="end" fill="#A4A4AD" font-family="Consolas, monospace" font-size="13" letter-spacing="1.4">AI SYSTEMS ENGINEER</text>
  <line x1="80" y1="126" x2="1120" y2="126" stroke="#232329" />

  <text fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="66" font-weight="600" letter-spacing="-3">
    <tspan x="80" y="244">Engineering deterministic</tspan>
    <tspan x="80" y="318">guardrails for autonomous</tspan>
    <tspan x="80" y="392">AI systems.</tspan>
  </text>

  <text x="80" y="464" fill="#A4A4AD" font-family="Segoe UI, Arial, sans-serif" font-size="23">
    Verifiable multi-agent loops / persistent memory / production-grade RAG.
  </text>

  <line x1="80" y1="520" x2="1120" y2="520" stroke="#232329" />
  <text x="80" y="552" fill="#71717A" font-family="Consolas, monospace" font-size="13" letter-spacing="1.5">PROBABILISTIC REASONING / DETERMINISTIC GUARANTEES</text>
  <text x="1120" y="552" text-anchor="end" fill="#71717A" font-family="Consolas, monospace" font-size="13" letter-spacing="1">arun0xyz@gmail.com</text>
</svg>
`;

await mkdir("public", { recursive: true });
await sharp(Buffer.from(svg)).png().toFile("public/og.png");
console.log("Wrote public/og.png");
