import { Box, Chip, Typography } from "@mui/material";
import { useEffect, useId, useMemo, useRef, useState } from "react";

const inr = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const SECTORS = [
  { name: "Information Tech", change: 0.84 },
  { name: "Financials", change: -0.31 },
  { name: "Automobile", change: 0.46 },
  { name: "FMCG", change: 0.12 },
  { name: "Pharma", change: 0.28 },
  { name: "Metal", change: -0.54 },
  { name: "Energy", change: 0.19 },
  { name: "Realty", change: -0.22 },
];

function marketSession() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .map((part) => [part.type, part.value]),
  );
  const weekday = parts.weekday;
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  if (weekday === "Sat" || weekday === "Sun") {
    return { label: "Closed", detail: "Weekend · cash market resumes Monday" };
  }
  if (minutes < 9 * 60) {
    return { label: "Pre-market", detail: "Cash open at 09:15 IST" };
  }
  if (minutes < 9 * 60 + 15) {
    return { label: "Pre-open", detail: "Order collection until 09:08 IST" };
  }
  if (minutes <= 15 * 60 + 30) {
    return { label: "Open", detail: "NSE & BSE cash session" };
  }
  return { label: "Closed", detail: "Session ended at 15:30 IST" };
}

function sessionDate() {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());
}

function Spark({ values, up }) {
  if (!values?.length) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const d = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 120;
      const y = 32 - ((value - min) / span) * 28;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width="120" height="36" viewBox="0 0 120 36" aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke={up ? "#1faf6a" : "#ef5350"}
        strokeWidth="1.6"
      />
    </svg>
  );
}

function IndexCard({ quote }) {
  const up = quote.change >= 0;
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        border: "1px solid #243041",
        backgroundColor: "#12181f",
        minWidth: 0,
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
        <Box>
          <Typography sx={{ fontSize: 12, color: "text.secondary", fontWeight: 600 }}>
            {quote.name}
          </Typography>
          <Typography
            sx={{
              mt: 0.5,
              fontFamily: '"JetBrains Mono", ui-monospace, monospace',
              fontSize: 22,
              fontWeight: 650,
              letterSpacing: "-0.03em",
            }}
          >
            {inr.format(quote.price)}
          </Typography>
        </Box>
        <Spark values={quote.spark} up={up} />
      </Box>
      <Typography
        sx={{
          mt: 1,
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 13,
          fontWeight: 600,
          color: up ? "#1faf6a" : "#ef5350",
        }}
      >
        {up ? "+" : ""}
        {quote.change.toFixed(2)} · {up ? "+" : ""}
        {quote.changePct.toFixed(2)}%
      </Typography>
      <Typography sx={{ mt: 0.5, fontSize: 12, color: "text.secondary" }}>
        Prev close {inr.format(quote.prevClose)}
      </Typography>
    </Box>
  );
}

export default function Dashboard({ quotes, source }) {
  const [sectors, setSectors] = useState(SECTORS);
  const [updates, setUpdates] = useState([]);
  const quotesRef = useRef(quotes);
  quotesRef.current = quotes;
  const session = marketSession();

  const breadth = useMemo(() => {
    const advances = quotes.filter((quote) => quote.change >= 0).length;
    return { advances, declines: quotes.length - advances, total: quotes.length };
  }, [quotes]);

  useEffect(() => {
    const id = setInterval(() => {
      setSectors((current) =>
        current.map((sector) => ({
          ...sector,
          change: Number(
            (sector.change + (Math.random() - 0.5) * 0.06).toFixed(2),
          ),
        })),
      );
    }, 4000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const publish = () => {
      const currentQuotes = quotesRef.current;
      if (!currentQuotes.length) return;
      const leader = [...currentQuotes].sort(
        (a, b) => b.changePct - a.changePct,
      )[0];
      const laggard = [...currentQuotes].sort(
        (a, b) => a.changePct - b.changePct,
      )[0];
      const time = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(new Date());
      setUpdates((current) => {
        if (current[0] && Date.now() - current[0].at < 15000) return current;
        const note = {
          id: crypto.randomUUID(),
          at: Date.now(),
          time,
          title: `${leader.name} leads the tape at ${leader.changePct >= 0 ? "+" : ""}${leader.changePct.toFixed(2)}%`,
          body: `${laggard.name} is the softest of the four indices, ${laggard.changePct >= 0 ? "up" : "down"} ${Math.abs(laggard.changePct).toFixed(2)}% versus the previous close.`,
        };
        return [note, ...current].slice(0, 6);
      });
    };

    publish();
    const id = setInterval(publish, 20000);
    return () => clearInterval(id);
  }, []);

  const advanceShare = breadth.total
    ? (breadth.advances / breadth.total) * 100
    : 0;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "flex-end" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="h5">Market overview</Typography>
          <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 14 }}>
            {sessionDate()} · India cash markets
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Chip
            size="small"
            label={session.label}
            sx={{
              fontWeight: 700,
              backgroundColor:
                session.label === "Open" ? "rgba(31,175,106,0.16)" : "#1c2633",
              color: session.label === "Open" ? "#7dffa8" : "#c5d0dc",
            }}
          />
          <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
            {session.detail}
            {source === "indicative" ? " · indicative tape" : " · live feed"}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            lg: "repeat(4, 1fr)",
          },
          gap: 1.5,
        }}
      >
        {quotes.map((quote) => (
          <IndexCard key={quote.symbol} quote={quote} />
        ))}
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.3fr 1fr" },
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            border: "1px solid #243041",
            backgroundColor: "#12181f",
          }}
        >
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Market updates</Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5,maxHeight:"600px",overflow:"scroll" }}>
            {(updates.length
              ? updates
              : [
                  {
                    id: "desk",
                    time: "—",
                    title: "Waiting for the first tape print",
                    body: "Index notes appear here as Nifty, Sensex, Bank Nifty, and Nifty IT move.",
                  },
                ]
            ).map((item) => (
              <Box
                key={item.id}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "52px 1fr",
                  gap: 1.5,
                  pb: 1.5,
                  borderBottom: "1px solid #1c2633",
                  "&:last-child": { borderBottom: "none", pb: 0 },
                }}
              >
                <Typography
                  sx={{
                    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                    fontSize: 12,
                    color: "text.secondary",
                    pt: 0.3,
                  }}
                >
                  {item.time}
                </Typography>
                <Box>
                  <Typography sx={{ fontSize: 14, fontWeight: 650 }}>
                    {item.title}
                  </Typography>
                  <Typography sx={{ mt: 0.4, fontSize: 13, color: "text.secondary" }}>
                    {item.body}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              border: "1px solid #243041",
              backgroundColor: "#12181f",
            }}
          >
            <Typography sx={{ fontWeight: 700 }}>Index breadth</Typography>
            <Typography sx={{ mb: 1.5, fontSize: 12, color: "text.secondary" }}>
              Across the four indices on the tape
            </Typography>
            <Box
              sx={{
                display: "flex",
                height: 10,
                borderRadius: 99,
                overflow: "hidden",
                backgroundColor: "#2a1c22",
              }}
            >
              <Box sx={{ width: `${advanceShare}%`, backgroundColor: "#1faf6a" }} />
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1.25 }}>
              <Typography sx={{ fontSize: 13, color: "#1faf6a", fontWeight: 650 }}>
                Higher {breadth.advances}
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#ef5350", fontWeight: 650 }}>
                Lower {breadth.declines}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              border: "1px solid #243041",
              backgroundColor: "#12181f",
            }}
          >
            <Typography sx={{ fontWeight: 700 }}>Sector pulse</Typography>
            <Typography sx={{ mb: 1, fontSize: 12, color: "text.secondary" }}>
              Illustrative session moves
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 1,
              }}
            >
              {sectors.map((sector) => {
                const up = sector.change >= 0;
                return (
                  <Box
                    key={sector.name}
                    sx={{
                      px: 1.25,
                      py: 1,
                      borderRadius: 1.5,
                      backgroundColor: up
                        ? "rgba(31,175,106,0.12)"
                        : "rgba(239,83,80,0.12)",
                    }}
                  >
                    <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                      {sector.name}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                        fontSize: 13,
                        fontWeight: 700,
                        color: up ? "#1faf6a" : "#ef5350",
                      }}
                    >
                      {up ? "+" : ""}
                      {sector.change.toFixed(2)}%
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
