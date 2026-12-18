import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Covered_By_Your_Grace, IBM_Plex_Sans } from "next/font/google";
import { AlertWatcherClient } from "@/components/ClientOnly";
import { Nav } from "@/components/site/Nav";
import { MotionRoot } from "@/components/site/Motion";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["500", "700", "800"] });
const brush = Covered_By_Your_Grace({ variable: "--font-brush", subsets: ["latin"], weight: "400" });
const body = IBM_Plex_Sans({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  // Link previews (WhatsApp, Telegram) need absolute image URLs.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  applicationName: "Landed",
  appleWebApp: { capable: true, title: "Landed", statusBarStyle: "black-translucent" },
  title: "Landed: send money home over Fiber, see exactly what lands",
  description:
    "Fiber testnet transfer prototype: indicative FX quotes, authenticated hold-invoice claims and persistent settlement receipts. No bank payout.",
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${brush.variable}`}>
      <head>
        {/* Without JavaScript nothing can animate in, so show everything in its finished state. */}
        <noscript>
          <style>{`main [style*="opacity"]{opacity:1!important;transform:none!important}main img[style*="clip-path"]{clip-path:none!important}mask path{opacity:1!important;stroke-dasharray:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <MotionRoot>
          <Nav testnet />
          <AlertWatcherClient />
          <main id="main">{children}</main>
        </MotionRoot>
        <footer className="site-footer">
          <div className="wrap">
            <div className="footer-grid">
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static art */}
                <img className="footer-logo" src="/art/logo.webp" alt="Landed" width={1400} height={438} />
                <p>Explore indicative FX and Fiber hold-invoice claims. The operator controls the receiver node; bank payout is not connected.</p>
                <a className="cg-attrib" href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">
                  <span>Data by CoinGecko API</span>
                  {/* eslint-disable-next-line @next/next/no-img-element -- CoinGecko's own mark */}
                  <img src="/logos/coingecko.svg" alt="CoinGecko" width={2344} height={512} />
                </a>
              </div>
              <div>
                <h2>Use it</h2>
                <ul>
                  <li>
                    <Link href="/send">Send money</Link>
                  </li>
                  <li>
                    <Link href="/request">Ask for money</Link>
                  </li>
                  <li>
                    <Link href="/history">My links</Link>
                  </li>
                  <li>
                    <Link href="/#rates">Live rates</Link>
                  </li>
                  <li>
                    <Link href="/#how">How it works</Link>
                  </li>
                </ul>
              </div>
              <div>
                <h2>Check it</h2>
                <ul>
                  <li>
                    <a href="https://github.com/LSUDOKO/landed-fiber" target="_blank" rel="noreferrer">
                      Source code
                    </a>
                  </li>
                  <li>
                    <a href="https://docs.coingecko.com" target="_blank" rel="noreferrer">
                      CoinGecko API docs
                    </a>
                  </li>
                  <li>
                    <a href="https://www.fiber.world" target="_blank" rel="noreferrer">
                      Fiber Network
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="footer-base">
              <span>Testnet only. Live mode moves testnet assets; demo mode is simulated. No fiat payout.</span>
              <span>Built for Show Me the Use Case — Fiber Network Product Hackathon.</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
