import { Box, Button, Divider, Typography } from "@mui/material";
import { useState } from "react";
import FuturesOptions from "./FuturesOptions";
import StockCard from "./StockCard";
import StockSearch from "./StockSearch";
import TopStocksAI from "./TopStocksDashboard";

function App() {
  const [selectedStock, setSelectedStock] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState(0);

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
        flexGrow: 1,
        minWidth: 0,
        width: "100%",
        overflowX: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: {
            xs: "column",
            md: "row",
          },
          minHeight: "100vh",
          backgroundColor: "background.default",
          color: "text.primary",
        }}
      >
        {/* Sidebar */}
        <Box
          sx={{
            width: {
              xs: "100%",
              md: 220,
            },
            borderRight: {
              md: "1px solid #30363d",
            },
            borderBottom: {
              xs: "1px solid #30363d",
              md: "none",
            },
            p: 2,
          }}
        >
          <Typography
            variant="h6"
            sx={{
              mb: 2,
              fontWeight: 600,
              textAlign: {
                xs: "center",
                md: "left",
              },
              background: "linear-gradient(270deg,#ff4d4f,#52c41a,#ff4d4f)",
              backgroundSize: "400% 400%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              animation: "gradientMove 4s ease infinite",

              "@keyframes gradientMove": {
                "0%": {
                  backgroundPosition: "0% 50%",
                },
                "50%": {
                  backgroundPosition: "100% 50%",
                },
                "100%": {
                  backgroundPosition: "0% 50%",
                },
              },
            }}
          >
            MarketPulse AI
          </Typography>

          <Divider sx={{ mb: 2 }} />

          <Box
            sx={{
              display: "flex",
              flexDirection: {
                xs: "row",
                md: "column",
              },
              gap: 1,
              overflowX: "auto",
            }}
          >
            {["Stock Insights", "F&O", "Equities"].map((item, i) => (
              <Box
                key={i}
                onClick={() => setValue(i)}
                sx={{
                  p: 1.5,
                  cursor: "pointer",
                  borderRadius: 1,
                  whiteSpace: "nowrap",
                  fontSize: "14px",
                  textAlign: "center",
                  backgroundColor: value === i ? "#21262d" : "transparent",

                  "&:hover": {
                    backgroundColor: "#21262d",
                  },
                }}
              >
                {item}
              </Box>
            ))}
          </Box>
        </Box>

        {/* Main Content */}
        <Box
          sx={{
            flex: 1,
            p: {
              xs: 1,
              sm: 2,
              md: 3,
            },
            width: "100%",
            overflowX: "hidden",
          }}
        >
          {value === 0 && (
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
                  border: "1px solid #30363d",
                  p: 2,
                  backgroundColor: "#0d1117",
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
                    fontFamily: "JetBrains Mono",
                    textTransform: "none",
                    backgroundColor: "#238636",

                    "&:hover": {
                      backgroundColor: "#2ea043",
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
                    border: "1px solid #30363d",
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

          {value === 1 && (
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

          {value === 2 && (
            <Box
              sx={{
                border: "1px solid #30363d",
                borderRadius: 2,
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
    </Box>
  );
}

export default App;
