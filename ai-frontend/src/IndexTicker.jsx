import { Box, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";

const inr = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatIst() {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}

function Quote({ quote, flash }) {
  const up = quote.change >= 0;
  const color = up ? "#1faf6a" : "#ef5350";

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "baseline",
        gap: 1,
        px: 2.5,
        whiteSpace: "nowrap",
      }}
    >
      <Typography sx={{ fontSize: 12, fontWeight: 650, letterSpacing: "0.04em" }}>
        {quote.name}
      </Typography>
      <Typography
        sx={{
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 13,
          fontWeight: 600,
          color: flash === "up" ? "#7dffa8" : flash === "down" ? "#ffb4b0" : "#e7edf4",
          transition: "color 0.4s ease",
        }}
      >
        {inr.format(quote.price)}
      </Typography>
      <Typography
        sx={{
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 12,
          fontWeight: 600,
          color,
        }}
      >
        {up ? "+" : ""}
        {quote.change.toFixed(2)} ({up ? "+" : ""}
        {quote.changePct.toFixed(2)}%)
      </Typography>
    </Box>
  );
}

export default function IndexTicker({ quotes, source }) {
  const [clock, setClock] = useState(formatIst);
  const [flash, setFlash] = useState({});
  const previous = useRef({});

  useEffect(() => {
    const id = setInterval(() => setClock(formatIst()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const next = {};
    quotes.forEach((quote) => {
      const last = previous.current[quote.symbol];
      if (last != null && last !== quote.price) {
        next[quote.symbol] = quote.price > last ? "up" : "down";
      }
    });
    previous.current = Object.fromEntries(
      quotes.map((quote) => [quote.symbol, quote.price]),
    );
    if (!Object.keys(next).length) return undefined;
    setFlash(next);
    const id = setTimeout(() => setFlash({}), 500);
    return () => clearTimeout(id);
  }, [quotes]);

  const tape = [...quotes, ...quotes];

  return (
    <Box
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        display: "flex",
        alignItems: "center",
        height: 42,
        borderBottom: "1px solid #243041",
        backgroundColor: "#0e141b",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 1.5,
          height: "100%",
          borderRight: "1px solid #243041",
          flexShrink: 0,
          backgroundColor: "#101820",
        }}
      >
        <Box
          sx={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            backgroundColor: source === "live" ? "#1faf6a" : "#e0a106",
            boxShadow:
              source === "live"
                ? "0 0 0 4px rgba(31,175,106,0.18)"
                : "0 0 0 4px rgba(224,161,6,0.16)",
          }}
        />
        <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em" }}>
          {source === "live" ? "LIVE" : "TAPE"}
        </Typography>
        <Typography
          sx={{
            display: { xs: "none", sm: "block" },
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            fontSize: 11,
            color: "text.secondary",
          }}
        >
          {clock} IST
        </Typography>
      </Box>

      <Box sx={{ overflow: "hidden", flex: 1 }}>
        <Box className="ticker-track">
          {tape.map((quote, index) => (
            <Quote
              key={`${quote.symbol}-${index}`}
              quote={quote}
              flash={flash[quote.symbol]}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
