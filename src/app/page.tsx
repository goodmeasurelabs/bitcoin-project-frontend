import type { Metadata } from "next";
import { getDailyEdition } from "@/services/daily";
import { getBitCoinPrice, getMarketData } from "../services/utils";
import PurchasingPower from "./components/PurchasingPower";
export const dynamic = 'force-dynamic';
const wholeDollars = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
// The domain asks a question; the title and description answer it.
export async function generateMetadata(): Promise<Metadata> {
  const price = await getBitCoinPrice()
    .then((quote) => quote.rates.USD)
    .catch(() => undefined);
  const title = price
    ? `Bitcoin price today: ${wholeDollars(price)} · What's Bitcoin's Price?`
    : "Bitcoin price today · What's Bitcoin's Price?";
  const description = `${
    price ? `1 BTC is ${wholeDollars(price)} right now. ` : ""
  }See Bitcoin's live price, call its next move in a free Up or Down game, and find out what it buys in real life.`;
  return {
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      url: "https://whatsbitcoinsprice.com/",
      images: [{ url: "/play/card?score=0", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      images: ["/play/card?score=0"],
    },
  };
}
export default async function Home() {
  const [market, edition] = await Promise.all([
    getMarketData(),
    getDailyEdition(),
  ]);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "What's Bitcoin's Price?",
    url: "https://whatsbitcoinsprice.com/",
    description:
      "Bitcoin's live price, a free next-move prediction game, and what Bitcoin buys in real life.",
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PurchasingPower initialData={market} dailyEdition={edition} />
    </>
  );
}
