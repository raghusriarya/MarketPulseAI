import { useEffect, useRef, useState } from "react";

export const INDEX_SEEDS = [
  { symbol: "^NSEI", name: "NIFTY 50", price: 26142.35, prevClose: 26088.2 },
  { symbol: "^BSESN", name: "SENSEX", price: 85640.12, prevClose: 85410.55 },
  { symbol: "^NSEBANK", name: "BANK NIFTY", price: 56218.4, prevClose: 56402.1 },
  { symbol: "^CNXIT", name: "NIFTY IT", price: 42890.75, prevClose: 42640.3 },
];

const withChange = (quote) => {
  const change = quote.price - quote.prevClose;
  return {
    ...quote,
    change: Number(change.toFixed(2)),
    changePct: Number(((change / quote.prevClose) * 100).toFixed(2)),
    spark: quote.spark?.length
      ? quote.spark
      : Array.from({ length: 18 }, (_, i) =>
          Number(
            (
              quote.prevClose +
              ((quote.price - quote.prevClose) * i) / 17
            ).toFixed(2),
          ),
        ),
  };
};

const nudge = (quote) => {
  const step = quote.price * (Math.random() - 0.48) * 0.00035;
  const price = Number((quote.price + step).toFixed(2));
  const spark = [...(quote.spark || []), price].slice(-24);
  return withChange({ ...quote, price, spark });
};

export function useIndexStream() {
  const [quotes, setQuotes] = useState(() => INDEX_SEEDS.map(withChange));
  const [source, setSource] = useState("indicative");
  const sourceRef = useRef("indicative");

  useEffect(() => {
    let cancelled = false;
    const api = import.meta.env.VITE_API_URL;

    const pull = async () => {
      try {
        const res = await fetch(`${api}/market/indices`);
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && Array.isArray(json.quotes) && json.quotes.length) {
          setQuotes(json.quotes.map(withChange));
          sourceRef.current = "live";
          setSource("live");
        }
      } catch {
        /* keep the last tape if the feed drops */
      }
    };

    pull();
    const poll = setInterval(pull, 12000);
    const ticks = setInterval(() => {
      if (sourceRef.current === "live") return;
      setQuotes((current) => current.map(nudge));
    }, 1400);

    return () => {
      cancelled = true;
      clearInterval(poll);
      clearInterval(ticks);
    };
  }, []);

  return { quotes, source };
}
