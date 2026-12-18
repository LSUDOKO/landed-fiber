import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
import { chromium } from "@playwright/test";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ink = "#f5f5f2";
const muted = "#a8a8a3";
const amber = "#e6c27a";
const green = "#b9f5d2";
const line = "#454545";
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const text = (x, y, value, size = 24, color = ink, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${extra}>${esc(value)}</text>`;
const lines = (x, y, values, size = 22, color = muted, step = 31) => values.map((value, i) => text(x, y + i * step, value, size, color)).join("");
const rect = (x, y, w, h, fill = "#111111", stroke = line, radius = 20) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}"/>`;
const arrow = (path, color = ink, dashed = false) => `<path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" ${dashed ? 'stroke-dasharray="7 7"' : ""} marker-end="url(#arrow-${color.slice(1)})"/>`;
const label = (x, y, title, body, w = 300, h = 130, color = ink) => rect(x, y, w, h) + text(x + 24, y + 39, title, 25, color, `font-weight="700" data-fit-width="${w - 48}"`) + body.map((value, i) => text(x + 24, y + 74 + i * 31, value, 21, muted, `data-fit-width="${w - 48}"`)).join("");
const heading = (kicker, title, subtitle) => text(60, 56, kicker, 18, amber, 'letter-spacing="3"') + text(60, 112, title, 42, ink, 'class="display" font-weight="700"') + text(60, 153, subtitle, 21, muted);
const footer = (y, title, subtitle) => `<path d="M60 ${y - 28}H1140" stroke="${line}"/>` + text(60, y + 5, title, 20, ink) + text(60, y + 36, subtitle, 18, muted);
const fontFaces = [];
for (const [name, file] of [["LandedBody", "body"], ["LandedDisplay", "display"]]) {
  const path = resolve(root, `video/public/fonts/${file}.woff2`);
  try {
    await access(path);
    fontFaces.push(`@font-face{font-family:${name};src:url(data:font/woff2;base64,${(await readFile(path)).toString("base64")}) format('woff2');}`);
  } catch {}
}
const svg = (w, h, name, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title"><title id="title">${esc(name)}</title><defs><style>${fontFaces.join("")}text{font-family:LandedBody,Arial,sans-serif}.display{font-family:LandedDisplay,Arial,sans-serif}</style>${[ink, muted, amber, green].map(color => `<marker id="arrow-${color.slice(1)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${color}"/></marker>`).join("")}</defs><rect width="${w}" height="${h}" fill="#000000"/>${body}</svg>`;
const logo = (await readFile(resolve(root, "public/art/logo-full.webp"))).toString("base64");
const assets = [];

let banner = `<defs><radialGradient id="glow"><stop stop-color="#242424"/><stop offset="1" stop-color="#000000"/></radialGradient></defs><ellipse cx="1260" cy="290" rx="460" ry="410" fill="url(#glow)"/>`;
banner += `<image href="data:image/webp;base64,${logo}" x="66" y="24" width="420" height="174"/>`;
banner += text(86, 241, "FAMILY SUPPORT. BUILT ON FIBER.", 21, amber, 'letter-spacing="4"');
banner += text(80, 342, "Closer to home.", 83, ink, 'class="display" font-weight="700"');
banner += text(80, 438, "Clearer at every step.", 73, ink, 'class="display" font-weight="700"');
banner += lines(86, 501, ["Requests, shared goals and conditional payments.", "A working testnet foundation for money that matters."], 25, muted, 36);
for (let i = 0; i < 5; i++) banner += `<path d="M${1450 + i * 17} -50C${1370 + i * 17} 80 ${1510 + i * 17} 190 ${1340 + i * 17} 280S${1150 + i * 17} 430 ${1240 + i * 17} 570S${1460 + i * 17} 760 ${1650 + i * 17} 520" fill="none" stroke="${ink}" stroke-width="3" opacity="${0.58 - i * 0.07}"/>`;
banner += rect(1035, 320, 390, 166, "#111111", "#666666", 25);
banner += text(1065, 368, "QUOTE  →  HOLD  →  CLAIM", 23, ink, 'font-weight="700"');
banner += lines(1065, 407, ["Node-observed payment states.", "A receipt you can inspect."], 23);
banner += `<path d="M86 600H1514" stroke="${line}"/>` + text(86, 636, "LANDED × FIBER NETWORK", 18, ink, 'letter-spacing="2"') + text(950, 636, "CKB TESTNET  /  NO FIAT PAYOUT", 18, amber, 'letter-spacing="1"');
assets.push({ path: "public/brand/banner", width: 1600, height: 680, name: "Landed — closer to home, clearer at every step", body: banner });

let architecture = heading("01 / SYSTEM ARCHITECTURE", "Two human interfaces. One conditional rail.", "Solid arrows: requests / storage. Dashed arrows: private RPC. Amber: testnet value.");
architecture += label(60, 205, "Sender browser", ["Quote, invoice QR, history", "Own payer / test operator"]);
architecture += label(450, 205, "CoinGecko", ["Rate + source timestamp", "No exchange execution"]);
architecture += label(840, 205, "Recipient browser", ["Private claim capability", "Operator-custodied release"]);
architecture += label(390, 435, "Landed · Next.js API", ["Ownership + same-origin guards", "Quotes, invoices, claims, receipts", "Reconciliation + spending budgets"], 420, 164);
architecture += arrow("M210 335V380H430V429") + arrow("M600 335V429") + arrow("M990 335V380H770V429");
architecture += label(435, 650, "SQLite / libSQL", ["Revision-based updates", "Encrypted secrets at rest"], 330, 130);
architecture += arrow("M600 599V644");
architecture += label(60, 700, "Independent payer", ["Invoice / keysend funding", "Payer-side status evidence", "Matching funded channel"], 300, 155);
architecture += label(840, 700, "Operator receiver", ["Hold invoice + status", "Received → release → Paid", "Operator custody; no bank"], 300, 155);
architecture += arrow("M390 540H210V694", muted, true) + arrow("M810 540H990V694", muted, true);
architecture += text(69, 632, "Optional operator RPC", 20, muted) + text(885, 632, "Private receiver RPC", 20, muted);
architecture += arrow("M366 825H834", amber) + text(600, 813, "FIBER · ChannelReady · held TLC", 21, amber, 'text-anchor="middle"');
architecture += rect(60, 910, 1080, 112) + text(86, 950, "CKB TESTNET", 24, ink, 'font-weight="700"') + lines(86, 985, ["Channel funding / chain security below the off-chain payment flow. CKB is the verified asset."], 22);
architecture += footer(1075, "Outside the working boundary: fiat funding, executed FX and licensed bank / UPI payout.", "A funded token channel and lawful delivery arrangement are prerequisites, not configuration-only launches.");
assets.push({ path: "docs/assets/system-architecture", width: 1200, height: 1140, name: "Landed system architecture and custody boundary", body: architecture });

let sequence = heading("02 / CONDITIONAL PAYMENT", "An invoice is not a completed payment.", "Read the numbered path. The private claim authorizes operator-controlled settlement.");
const steps = [
  [60, 210, "01", "Reserve an indicative quote", ["Server owns amount, fee and expiry.", "15 minutes is not an executed FX lock."]],
  [650, 210, "02", "Persist before issuing", ["Random preimage → personalized hash.", "Encrypt secrets, then new_invoice."]],
  [650, 405, "03", "Fund from a separate payer", ["Pay the invoice using send_payment.", "Creation alone locks no funds."]],
  [60, 405, "04", "Observe the held payment", ["get_invoice reports Received.", "RPC acceptance alone is insufficient."]],
  [60, 600, "05", "Authorize the recipient claim", ["Validate the private claim capability.", "Reject unpaid or ineligible claims."]],
  [650, 600, "06", "Request conditional release", ["settle_invoice(hash, preimage).", "A request is not yet confirmation."]],
  [650, 795, "07", "Confirm node evidence", ["Receiver Paid confirms settlement.", "Query payer evidence if available."]],
  [60, 795, "08", "Keep a sanitized receipt", ["Persist status, fee and timestamps.", "Never publish preimages or secrets."]],
];
for (const [x, y, n, title, body] of steps) sequence += rect(x, y, 490, 150) + text(x + 24, y + 38, n, 22, amber, 'font-weight="700"') + text(x + 74, y + 38, title, 23, ink, 'font-weight="700"') + lines(x + 24, y + 84, body, 22, muted, 33);
sequence += arrow("M556 285H644") + arrow("M895 360V399") + arrow("M644 480H556") + arrow("M305 555V594") + arrow("M556 675H644") + arrow("M895 750V789") + arrow("M644 870H556");
sequence += footer(1000, "Verified locally: CKB hold invoice → Received → Paid, with separate payer Success.", "The fiat value is indicative. A settled Fiber receipt is not a bank-payout confirmation.");
assets.push({ path: "docs/assets/payment-sequence", width: 1200, height: 1060, name: "Landed eight-step Fiber hold-invoice payment sequence", body: sequence });

let states = heading("03 / PAYMENT TRUTH", "Different clocks. Different outcomes.", "Node evidence governs settlement and refund status; timers do not invent confirmation.");
states += label(60, 205, "15 min · quote", ["Reservation for invoice creation", "Not an FX execution guarantee"], 335, 120);
states += label(433, 205, "60 min · unpaid invoice", ["Unpaid creation window", "Expiry alone is not a refund"], 335, 120);
states += label(806, 205, "Held TLC · node deadline", ["Separate, observed timeout", "Unknown means unknown timing"], 335, 120);
const stateBox = (x, y, title, note, color = ink) => rect(x, y, 180, 108) + text(x + 90, y + 39, title, 23, color, 'text-anchor="middle" font-weight="700"') + text(x + 90, y + 77, note, 18, muted, 'text-anchor="middle"');
states += stateBox(60, 395, "created", "unpaid") + stateBox(285, 395, "submitting", "send uncertain") + stateBox(510, 395, "paid", "Received") + stateBox(735, 395, "settling", "release requested") + stateBox(960, 395, "settled", "receiver Paid", green);
states += arrow("M246 449H279") + arrow("M471 449H504") + arrow("M696 449H729") + arrow("M921 449H954");
states += stateBox(60, 630, "expired", "unpaid window") + stateBox(285, 630, "cancelling", "reserved") + stateBox(510, 630, "cancelled", "unpaid confirmed");
states += arrow("M150 503V624", muted) + text(169, 561, "unpaid expiry", 19, muted);
states += arrow("M175 503V590H375V624", muted) + text(278, 576, "cancel unpaid", 19, muted) + arrow("M471 684H504", muted);
states += stateBox(735, 835, "refund_pending", "not confirmed", amber) + stateBox(960, 835, "refunded", "both-side evidence", green);
states += arrow("M670 503H700V795H825V829", amber) + text(425, 774, "observed held timeout", 20, amber);
states += arrow("M825 503V829", amber) + text(844, 775, "timeout", 19, amber) + arrow("M921 889H954", green);
states += stateBox(60, 835, "failed", "invoice RPC failed", amber) + lines(266, 876, ["A live creation failure stays failed.", "No simulated payment is substituted."], 21);
states += footer(999, "Refunded requires receiver expiry / cancellation AND observed configured-payer failure.", "External-wallet payers may need their own wallet evidence. A paid hold survives quote expiry.");
assets.push({ path: "docs/assets/payment-states", width: 1200, height: 1060, name: "Landed payment states, separate clocks and refund evidence", body: states });

let cost = heading("04 / RESEARCH · RBI SURVEY 2023–24", "Small transfers carry a larger cost burden.", "Weighted-average remittance cost by transaction-size bracket. India inward-remittance survey.");
const chartX = 340;
const scale = 132;
for (let tick = 0; tick <= 5; tick++) cost += `<path d="M${chartX + tick * scale} 225V510" stroke="#303030"/>` + text(chartX + tick * scale, 551, `${tick}%`, 21, muted, 'text-anchor="middle"');
for (const [labelText, value, y] of [["Below $200", 4.6, 275], ["$200–$500", 2.4, 420]]) cost += text(60, y + 32, labelText, 29, ink, 'font-weight="700"') + `<rect x="${chartX}" y="${y}" width="${value * scale}" height="46" rx="3" fill="${ink}"/>` + text(chartX + value * scale + 21, y + 33, `${value.toFixed(1)}%`, 29, amber, 'font-weight="700"');
cost += text(340, 596, "Cost as a percentage of the remittance amount", 22, muted);
cost += rect(60, 651, 1080, 113) + lines(85, 691, ["The below-$200 bracket also had the highest number of transactions.", "This is not a UAE retail quote or evidence of Landed’s realized savings."], 23, ink, 35);
cost += footer(821, "Source: RBI · Changing Dynamics of India’s Remittances · 19 March 2025.", "Chart 7 / sixth survey. Landed’s quoted 0.75% allocation is not an all-in delivered price.");
assets.push({ path: "docs/assets/small-transfer-costs", width: 1200, height: 885, name: "RBI 2023–24 weighted-average costs: below 200 dollars 4.6 percent, 200 to 500 dollars 2.4 percent", body: cost });

let market = heading("05 / GLOBAL CONTEXT · WORLD BANK 2024 ESTIMATES", "A global need. A focused first test.", "Annual officially recorded remittance flows, in US dollars. These scopes overlap; do not add them.");
for (const [x, value, title, body] of [[60, "$905bn", "Worldwide", ["All destination economies", "2024 estimate"]], [433, "$685bn", "Low- and middle-income", ["Subset of the worldwide total", "2024 estimate"]], [806, "$129bn", "India", ["One destination within LMICs", "2024 estimate"]]]) market += rect(x, 225, 335, 250) + text(x + 24, 291, value, 57, ink, 'class="display" font-weight="700"') + text(x + 24, 350, title, 24, amber, 'font-weight="700"') + lines(x + 24, 397, body, 22);
market += rect(60, 535, 1080, 136) + text(86, 577, "WHY THE PROTOTYPE STARTS NARROW", 23, ink, 'font-weight="700"') + lines(86, 616, ["Global opportunity ≠ a serviceable market today. UAE–India is a proposed beachhead.", "Licensing, funded asset liquidity, payout coverage and repeat use still need validation."], 22);
market += footer(735, "Source: World Bank · In 2024, remittance flows to LMICs are expected to reach $685bn.", "Historical estimates, not a 2026 forecast. Transaction volume is not Landed revenue.");
assets.push({ path: "docs/assets/global-market", width: 1200, height: 800, name: "World Bank 2024 remittance estimates with overlapping global, LMIC and India scopes", body: market });

await mkdir(resolve(root, "docs/assets"), { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1.5 });
  for (const asset of assets) {
    const source = svg(asset.width, asset.height, asset.name, asset.body);
    await writeFile(resolve(root, `${asset.path}.svg`), source);
    await page.setViewportSize({ width: asset.width, height: asset.height });
    await page.setContent(`<html><head><style>body{margin:0;background:#000}svg{display:block}</style></head><body>${source}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.locator("svg").evaluate(element => {
      for (const node of element.querySelectorAll("text[data-fit-width]")) {
        const maximum = Number(node.getAttribute("data-fit-width"));
        const width = node.getBBox().width;
        if (width > maximum) node.setAttribute("font-size", String(Number(node.getAttribute("font-size")) * maximum / width));
      }
    });
    await writeFile(resolve(root, `${asset.path}.svg`), await page.locator("svg").evaluate(element => element.outerHTML));
    const outside = await page.locator("svg").evaluate(element => [...element.querySelectorAll("text")].filter(node => {
      const box = node.getBBox();
      return box.x < 0 || box.y < 0 || box.x + box.width > element.viewBox.baseVal.width || box.y + box.height > element.viewBox.baseVal.height;
    }).map(node => node.textContent));
    if (outside.length) throw new Error(`${asset.path}: clipped text: ${outside.join(", ")}`);
    await page.locator("svg").screenshot({ path: resolve(root, `${asset.path}.png`) });
    console.log(`${asset.path}: SVG + PNG (${asset.width}×${asset.height})`);
  }
} finally {
  await browser.close();
}
if (!fontFaces.length) console.log("Portable fallback fonts used; optional brand fonts can be placed in video/public/fonts before regeneration.");
console.log("Six local graphics rendered. No external rendering service or generation model was used.");
