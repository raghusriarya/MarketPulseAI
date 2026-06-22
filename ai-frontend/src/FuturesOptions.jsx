import {
  Box,
  Button,
  MenuItem,
  Select,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";

function FuturesOptions() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [data, setData] = useState([]);
  const [pcr, setPcr] = useState(null);
  const [insight, setInsight] = useState(null);
  const [indices, setIndices] = useState([]);
  const [selected, setSelected] = useState("^NSEI");
  const [atm, setAtm] = useState(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/fo/indices`)
      .then((res) => res.json())
      .then(setIndices);
  }, []);

  const fetchData = async (symbol = selected) => {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/fo/option-chain?symbol=${symbol}`,
    );
    const json = await res.json();

    setData(json.data || []);
    setPcr(json.pcr);
    setAtm(json.atm);
  };

  const [analyzing, setAnalyzing] = useState(false);

  const analyze = async () => {
    if (!data?.length) return;

    setAnalyzing(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/fo/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, symbol: selected }),
      });

      const json = await res.json();
      if (!json.error) setInsight(json);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const maxCall = useMemo(
    () => Math.max(...data.map((d) => d.call?.oi || 0), 1),
    [data],
  );

  const maxPut = useMemo(
    () => Math.max(...data.map((d) => d.put?.oi || 0), 1),
    [data],
  );

  const Metric = ({ label, value }) => (
    <Box
      sx={{
        border: "1px solid #30363d",
        p: isMobile ? 0.8 : 1,
        textAlign: "center",
      }}
    >
      <Typography variant="caption" sx={{ opacity: 0.6 }}>
        {label}
      </Typography>
      <Typography fontWeight={600} fontSize={isMobile ? 12 : 14}>
        {value || "--"}
      </Typography>
    </Box>
  );

  return (
    <Box
      sx={{
        fontFamily: "JetBrains Mono",
        color: "#c9d1d9",
        height: "100vh",
        overflow: "hidden", // 🔥 fix scroll nesting
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* 🔥 HEADER */}
      <Box
        sx={{
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          justifyContent: "space-between",
          gap: 1,
          mb: 1,
        }}
      >
        {/* PCR + BUTTON */}
        <Box
          sx={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            gap: 1,
            alignItems: isMobile ? "flex-start" : "center",
          }}
        >
          <Typography fontSize={isMobile ? 13 : 14}>
            PCR:{" "}
            <span
              style={{
                color: pcr > 1 ? "#00e676" : "#ff5252",
                fontWeight: 600,
              }}
            >
              {pcr || "--"}
            </span>
          </Typography>

          <Button
            onClick={analyze}
            disabled={analyzing}
            size="small"
            sx={{
              border: "1px solid #30363d",
              color: "#00e676",
              textTransform: "none",
            }}
          >
            {analyzing ? "Analyzing..." : "Analyze"}
          </Button>
        </Box>

        {/* SELECT */}
        <Box sx={{ display: "flex", gap: 1 }}>
          <Select
            size="small"
            fullWidth={isMobile}
            value={selected}
            onChange={(e) => {
              setSelected(e.target.value);
              fetchData(e.target.value);
            }}
            sx={{ color: "#c9d1d9", minWidth: isMobile ? "100%" : 160 }}
          >
            {indices.map((i) => (
              <MenuItem key={i.value} value={i.value}>
                {i.label}
              </MenuItem>
            ))}
          </Select>

          <Button size="small" onClick={() => fetchData()}>
            ↻
          </Button>
        </Box>
      </Box>

      {/* 🔥 SCROLLABLE AREA */}
      <Box sx={{ flex: 1, overflowY: "auto" }}>
        {insight && (
          <Box
            sx={{
              mb: 2,
              border: "1px solid #30363d",
              p: isMobile ? 1.5 : 2.5,
              background: "linear-gradient(135deg, #0d1117, #111827)",
              borderRadius: 2,
            }}
          >
            <Typography sx={{ fontSize: 11, opacity: 0.6, mb: 1 }}>
              🤖 AI MARKET INSIGHT
            </Typography>

            <Box
              sx={{
                display: "flex",
                flexDirection: isMobile ? "column" : "row",
                justifyContent: "space-between",
                gap: 1,
                mb: 2,
              }}
            >
              <Typography fontSize={isMobile ? 16 : 18} fontWeight={600}>
                {insight.signal}
              </Typography>

              <Box
                sx={{
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 1,
                  fontSize: 12,
                  alignSelf: isMobile ? "flex-start" : "center",
                }}
              >
                {insight.signal}
              </Box>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3, 1fr)",
                gap: 1,
                mb: 2,
              }}
            >
              <Metric label="PCR" value={insight.pcr} />
              <Metric label="Support" value={insight.support} />
              {!isMobile && (
                <Metric label="Resistance" value={insight.resistance} />
              )}
            </Box>

            {isMobile && (
              <Metric label="Resistance" value={insight.resistance} />
            )}
          </Box>
        )}

        {/* 🔥 TABLE HEADER */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr 80px 1fr" : "1fr 120px 1fr",
            fontSize: isMobile ? 10 : 12,
            position: "sticky",
            top: 0,
            background: "#0d1117",
            zIndex: 2,
            borderBottom: "1px solid #30363d",
            pb: 1,
          }}
        >
          <span>CALL OI</span>
          <span style={{ textAlign: "center" }}>STRIKE</span>
          <span style={{ textAlign: "right" }}>PUT OI</span>
        </Box>

        {/* 🔥 OPTION CHAIN */}
        {data.map((row, i) => {
          const isATM = row.strike === atm;

          const callPct = (row.call?.oi || 0) / maxCall;
          const putPct = (row.put?.oi || 0) / maxPut;

          return (
            <Box
              key={i}
              sx={{
                display: "grid",
                gridTemplateColumns: isMobile
                  ? "1fr 80px 1fr"
                  : "1fr 120px 1fr",
                fontSize: isMobile ? 11 : 13,
                borderBottom: "1px solid #161b22",
                backgroundColor: isATM ? "#1f2933" : "transparent",
              }}
            >
              <Box sx={{ position: "relative", p: 1 }}>
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    width: `${callPct * 100}%`,
                    background: "rgba(255,82,82,0.2)",
                  }}
                />
                {row.call?.oi}
              </Box>

              <Box sx={{ textAlign: "center", fontWeight: isATM ? 700 : 400 }}>
                {row.strike}
              </Box>

              <Box sx={{ position: "relative", p: 1, textAlign: "right" }}>
                <Box
                  sx={{
                    position: "absolute",
                    right: 0,
                    inset: 0,
                    width: `${putPct * 100}%`,
                    background: "rgba(0,230,118,0.2)",
                  }}
                />
                {row.put?.oi}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

export default FuturesOptions;
