import { Box, Button, Typography } from "@mui/material";
import {
  BarChart3,
  CandlestickChart,
  LayoutDashboard,
  LineChart,
} from "lucide-react";
import { useState } from "react";
import Dashboard from "./Dashboard";
import FuturesOptions from "./FuturesOptions";
import IndexTicker from "./IndexTicker";
import StockCard from "./StockCard";
import StockSearch from "./StockSearch";
import TopStocksAI from "./TopStocksDashboard";
import { useIndexStream } from "./useIndexStream";
import StockAIChat from "./components/StockAIChat/StockAIChat";

const NAV = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Stock Insights", icon: LineChart },
  { label: "F&O", icon: CandlestickChart },
  { label: "Equities", icon: BarChart3 },
];

function App() {
  const [selectedStock, setSelectedStock] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState(0);
  const { quotes, source } = useIndexStream();

  const sendMessage = async () => {
    const symbol = selectedStock?.value;

    if (!symbol) return;

    try {
      setLoading(true);

      const res = await fetch(`${import.meta.env.VITE_API_URL}/chat-stock`, {
        method: "POST",
        body: JSON.stringify({
          message: symbol,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await res.json();

      if (result.error) {
        alert(result.error);
        return;
      }

      setData(result);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch stock data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "background.default",
        color: "text.primary",
      }}
    >
      <IndexTicker quotes={quotes} source={source} />
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          flex: 1,
          minWidth: 0,
        }}
      >
        <Box
          component="nav"
          sx={{
            width: { xs: "100%", md: 232 },
            flexShrink: 0,
            borderRight: { md: "1px solid #243041" },
            borderBottom: { xs: "1px solid #243041", md: "none" },
            backgroundColor: "#0e141b",
            p: 2,
          }}
        >
          <Box sx={{ mb: 2, px: 1 }}>
            <Typography variant="h6">MarketPulse</Typography>
            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
              India markets desk
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "row", md: "column" },
              gap: 0.5,
              overflowX: "auto",
            }}
          >
            {NAV.map((item, i) => {
              const Icon = item.icon;
              const active = value === i;
              return (
                <Box
                  key={item.label}
                  component="button"
                  type="button"
                  onClick={() => setValue(i)}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    px: 1.25,
                    py: 1,
                    cursor: "pointer",
                    border: 0,
                    font: "inherit",
                    textAlign: "left",
                    width: { xs: "auto", md: "100%" },
                    borderRadius: 1.5,
                    whiteSpace: "nowrap",
                    fontSize: 14,
                    fontWeight: active ? 650 : 500,
                    color: active ? "#f4f7fb" : "text.secondary",
                    backgroundColor: active ? "#1a2636" : "transparent",
                    "&:hover": { backgroundColor: "#172232" },
                  }}
                >
                  <Icon size={16} />
                  {item.label}
                </Box>
              );
            })}
          </Box>
        </Box>

        <Box
          component="main"
          sx={{
            flex: 1,
            minWidth: 0,
            p: { xs: 1.5, sm: 2, md: 3 },
          }}
        >
          {value === 0 && <Dashboard quotes={quotes} source={source} />}

          {value === 1 && (
            <>
              {/* Search Section */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: {
                    xs: "column",
                    sm: "row",
                  },
                  gap: 2,
                  alignItems: {
                    xs: "stretch",
                    sm: "center",
                  },
                  border: "1px solid #243041",
                  p: 2,
                  backgroundColor: "#12181f",
                  borderRadius: 2,
                }}
              >
                <Box
                  sx={{
                    flex: 1,
                    width: "100%",
                  }}
                >
                  <StockSearch onSelect={(val) => setSelectedStock(val)} />
                </Box>

                <Button
                  variant="contained"
                  onClick={sendMessage}
                  disabled={loading}
                  sx={{
                    height: 40,
                    width: {
                      xs: "100%",
                      sm: 140,
                    },
                    minWidth: {
                      xs: "100%",
                      sm: 140,
                    },
                    backgroundColor: "#1f6feb",

                    "&:hover": {
                      backgroundColor: "#388bfd",
                    },
                  }}
                >
                  {loading ? "Analyzing..." : "Analyze"}
                </Button>
              </Box>

              {/* Stock Result */}
              {data && (
                <Box
                  sx={{
                    mt: 2,
                    border: "1px solid #243041",
                    borderRadius: 2,
                    p: {
                      xs: 1,
                      sm: 2,
                    },
                    overflowX: "auto",
                  }}
                >
                  <StockCard data={data} />
                </Box>
              )}
            </>
          )}

          {value === 2 && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                minHeight: 400,
              }}
            >
              <FuturesOptions />
            </Box>
          )}

          {value === 3 && (
            <Box
              sx={{
                border: "1px solid #243041",
                borderRadius: 2,
                backgroundColor: "#12181f",
                p: {
                  xs: 1,
                  sm: 2,
                },
              }}
            >
              <TopStocksAI />
            </Box>
          )}
        </Box>
      </Box>
      <StockAIChat />
    </Box>
  );
}

export default App;
