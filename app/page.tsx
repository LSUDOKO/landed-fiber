import Link from "next/link";
import { HomeQuote } from "@/components/HomeQuote";
import { BrushDraw, Drift, Enter, HeroParallax, Reveal, ScrollLines, Wipe } from "@/components/site/Motion";
import { LOGO, RIBBON_A, RIBBON_B } from "@/components/site/brushPaths";
import { CORRIDORS, isSendable } from "@/lib/corridors";

const BUILT_ON = [
  { role: "Rates from", name: "CoinGecko", href: "https://www.coingecko.com/en/api", logo: "/logos/coingecko.svg", w: 2344, h: 512, full: true },
  { role: "Money moves on", name: "Fiber Network", href: "https://www.fiber.world", logo: "/logos/fiber.svg", w: 24, h: 24 },
  { role: "Settled on", name: "CKB", href: "https://www.nervos.org", logo: "/logos/ckb.svg", w: 24, h: 24 },
  { role: "Conditional payment", name: "Hold invoice", href: "https://www.fiber.world/docs/build/encrypted-data-payment", logo: "/logos/fiber.svg", w: 24, h: 24 },
];

const STEPS = [
  ["Request an indicative quote", "Landed compares CoinGecko market references and converts the sender currency. Known fees are included; unknown fees are disclosed."],
  ["Fund a Fiber hold invoice", "A server quote reservation lasts 15 minutes. A separately expiring hold invoice is paid by your wallet or an authorized operator test node."],
  ["Send a private claim link", "After payment is received, share the secret link through WhatsApp. Anyone with the link can authorize release to the receiver node."],
  ["Confirm settlement", "English, Hindi and Bahasa claim screens release the hold. Node evidence confirms settlement; refund timing depends on the actual TLC timeout."],
];

const CARDS = [
  { art: "bars", big: true, title: "Market references, side by side", body: "Compare indicative CoinGecko rates. Exchanges are data sources, not connected payout partners." },
  { art: "plane", big: true, title: "A private payment claim link", body: "Share the secret link after payment is received. The recipient needs no wallet to authorize the operator receiver's settlement." },
  { art: "pulse", title: "A receipt that stays current", body: "Persistent receipts poll node status and retain the recorded payment timeline across restarts." },
  { art: "bell", title: "Persistent rate alerts", body: "Save a target on the server. Hits stay in an inbox; protected cron checks and optional webhooks support background delivery when configured." },
  { art: "glass", title: "Held until a valid claim", body: "A Fiber hold invoice locks the payment. The actual TLC timeout governs expiry; refunds are shown only after node evidence confirms them." },
  { art: "envelope", title: "A shared family goal", body: "Contributors fund distinct invoices from separate browsers. Coordinated settlement is visible and retryable, not protocol-atomic." },
];

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <div className="hero-shade" aria-hidden="true" />
        <BrushDraw art={RIBBON_A} className="ribbon a" delay={0.15} each={1.5} />
        <BrushDraw art={RIBBON_B} className="ribbon b" delay={0.45} each={1.8} />
        <HeroParallax plate={<div />}>
          <BrushDraw art={LOGO} className="hero-logo" label="Landed" delay={0.5} each={0.5} gap={0.2} />
          <Enter delay={1.7}>
            <h1 id="hero-h">See what lands before you send.</h1>
          </Enter>
          <Enter delay={1.9}>
            <p className="lede">
              Compare indicative FX, fund a testnet Fiber hold invoice and share a private claim link.
              Persistent receipts show what the node confirms. No exchange trade or bank payout is connected.
            </p>
          </Enter>
          <Enter delay={2.1} className="row">
            <Link className="btn" href="/send">
              Send money
            </Link>
            <a className="btn secondary" href="#rates">
              See live rates
            </a>
          </Enter>
        </HeroParallax>
        <a className="scroll-cue" href="#rates" aria-label="Scroll to live rates" />
      </section>

      <section className="trust" aria-label="What Landed is built on">
        <div className="wrap">
          <ul>
            {BUILT_ON.map((b, i) => (
              <li key={b.name}>
                <Reveal delay={i * 0.07} y={14}>
                  <span>{b.role}</span>
                  <a href={b.href} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- partner marks, pre-sized SVG */}
                    <img src={b.logo} alt={b.full ? b.name : ""} width={b.w} height={b.h} />
                    {b.full ? null : b.name}
                  </a>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" id="rates" aria-labelledby="rates-h">
        <div className="wrap quote-band">
          <Reveal className="band-head">
            <h2 id="rates-h">Type a number. Watch it land.</h2>
            <p>
              Compare CoinGecko ticker-based market references across exchanges.
              These are indicative prices, not executable FX or a promise of bank delivery.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="quote-card glass">
            <HomeQuote />
          </Reveal>
        </div>
      </section>

      <section className="band" id="how" aria-labelledby="how-h">
        <div className="wrap how-wrap">
          <Drift by={70} className="ribbon">
            <BrushDraw art={RIBBON_A} inView each={1.6} />
          </Drift>
          <Reveal className="band-head">
            <h2 id="how-h">Four steps, one link.</h2>
          </Reveal>
          <ScrollLines>
            <ol>
              {STEPS.map(([title, body], i) => (
                <li key={title}>
                  <Reveal y={20}>
                    <span className="n" aria-hidden="true">
                      {i + 1}
                    </span>
                  </Reveal>
                  <Reveal delay={0.08}>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </ScrollLines>
        </div>
      </section>

      <section className="band" aria-labelledby="ways-h">
        <div className="wrap">
          <Reveal className="band-head">
            <h2 id="ways-h">Two ways to move it.</h2>
            <p>Whoever starts, the other person sees the amount in their own money before anything is sent.</p>
          </Reveal>
          <div className="ways">
            <Reveal className="way glass">
              <h3>You send a link</h3>
              <ul>
                <li>Type dollars, or type the rupiah they should get and Landed works out the dollars.</li>
                <li>They authorize a hold release through a private claim link.</li>
                <li>Cancel before payment; funded holds follow the node-observed timeout.</li>
              </ul>
              <Link className="btn" href="/send">
                Send money
              </Link>
            </Reveal>
            <Reveal delay={0.1} className="way glass">
              <h3>They ask with a request</h3>
              <ul>
                <li>They request an indicative local amount and share a prefilled send link.</li>
                <li>You review a server quote and fund the resulting Fiber invoice.</li>
                <li>The receiver claims through a secret link; bank payout remains unavailable.</li>
              </ul>
              <Link className="btn secondary" href="/request">
                Ask for money
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="what-h">
        <div className="wrap">
          <Reveal className="band-head">
            <h2 id="what-h">What you get that a bank transfer hides.</h2>
          </Reveal>
          <div className="cards">
            {CARDS.map((c, i) => (
              <Reveal key={c.art} delay={(i < 2 ? i : i - 2) * 0.07} className={`card glass${c.big ? " big" : ""}`}>
                <div className="card-art">
                  <Wipe src={`/art/spot-${c.art}.webp`} w={960} h={720} delay={0.15 + (i < 2 ? i : i - 2) * 0.07} />
                </div>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="lands-h">
        <div className="wrap">
          <Reveal className="band-head">
            <h2 id="lands-h">Where it lands.</h2>
            <p>
              Supported currencies have indicative market references. Fiber settles the configured testnet asset
              to the operator receiver node, not to a local bank account.
            </p>
          </Reveal>
          <ul className="lands">
            {CORRIDORS.map((c, i) => (
              <li key={c.fiat}>
                <Reveal delay={i * 0.05} y={16}>
                  <span className="cur">{c.currencyName}</span>
                </Reveal>
                <span className="where">
                  {c.country} · {c.venues.length} exchanges compared
                </span>
                <span className="state">{isSendable(c) ? <b>Indicative quotes</b> : <i>Rates only for now</i>}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" aria-labelledby="plain-h">
        <div className="wrap">
          <Reveal className="band-head">
            <h2 id="plain-h">Said plainly.</h2>
          </Reveal>
          <div className="plain">
            <Reveal className="glass">
              <h3>Know who controls the funds</h3>
              <p>Payments are held on Fiber until a valid claim. The operator controls the receiver node; no personal bank payout is connected.</p>
            </Reveal>
            <Reveal delay={0.08} className="glass">
              <h3>The numbers are not made up</h3>
              <p>Every rate comes from CoinGecko with its source and time shown. When a fee cannot be verified, it is listed as not included.</p>
            </Reveal>
            <Reveal delay={0.16} className="glass">
              <h3>The code is open</h3>
              <p>
                Read it, run it, check it:{" "}
                <a href="https://github.com/LSUDOKO/landed-fiber" target="_blank" rel="noreferrer">
                  github.com/LSUDOKO/landed-fiber
                </a>
                .
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="closer" aria-labelledby="closer-h">
        <Drift by={40} className="ribbon b">
          <BrushDraw art={RIBBON_B} inView each={1.6} />
        </Drift>
        <div className="wrap">
          <Reveal>
            <h2 id="closer-h">Send it home.</h2>
            <p>See the amount first. Then send the link.</p>
            <Link className="btn" href="/send">
              Send money
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
