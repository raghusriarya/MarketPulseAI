
import { useEffect, useRef, useState } from "react";

import {
    Fab,
    Paper,
    Box,
    Typography,
    IconButton,
    TextField,
    Avatar,
    CircularProgress,
    Stack,
} from "@mui/material";

import {
    Bot,
    X,
    Send,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
// const API_URL = "http://localhost:5001/api/chat";
const API_URL = `${import.meta.env.VITE_API_URL}/api/chat`;
const DAILY_LIMIT = 5;

// Generate a unique ID for each browser
const getClientId = () => {
    let clientId = localStorage.getItem("stock-ai-client-id");

    if (!clientId) {
        clientId = crypto.randomUUID();
        localStorage.setItem("stock-ai-client-id", clientId);
    }

    return clientId;
};

// Get today's date in India
const getToday = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
    }).format(new Date());
};

// Get locally displayed question count
const getRemainingQuestions = () => {
    const today = getToday();
    const saved = JSON.parse(
        localStorage.getItem("stock-ai-usage") || "{}"
    );

    return saved.date === today
        ? Math.max(0, DAILY_LIMIT - saved.count)
        : DAILY_LIMIT;
};

const StockAIChat = () => {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [remaining, setRemaining] = useState(
        getRemainingQuestions
    );

    const [messages, setMessages] = useState([
        {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
                "Hi! 👋 I'm Market Mind. Ask me anything about NSE, BSE, stocks, NIFTY, technical analysis or investing concepts.",
        },
    ]);

    const bottomRef = useRef(null);

    // Automatically scroll to latest message
    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, loading]);

    // Save local question count
    const updateUsage = () => {
        const today = getToday();

        const saved = JSON.parse(
            localStorage.getItem("stock-ai-usage") || "{}"
        );

        const count =
            saved.date === today ? saved.count + 1 : 1;

        localStorage.setItem(
            "stock-ai-usage",
            JSON.stringify({ date: today, count })
        );

        setRemaining(Math.max(0, DAILY_LIMIT - count));
    };

    // Send message to backend
    const handleSend = async () => {
        if (!message.trim() || loading || remaining === 0) return;

        const userMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: message.trim(),
        };

        const assistantMessage = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: "",
        };

        const updatedMessages = [...messages, userMessage];

        setMessages([...updatedMessages, assistantMessage]);

        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    messages: updatedMessages,
                    clientId: getClientId(),
                }),
            });

            // Handle API errors, including daily limit
            if (!response.ok) {
                const errorData = await response.json();

                if (response.status === 429) {
                    setRemaining(0);
                }

                throw new Error(
                    errorData.error || "API request failed"
                );
            }

            if (!response.body) {
                throw new Error("Streaming not supported");
            }

            // Update displayed daily usage
            updateUsage();

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            let buffer = "";

            while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                buffer += decoder.decode(value, {
                    stream: true,
                });

                const events = buffer.split("\n\n");

                buffer = events.pop() || "";

                for (const event of events) {
                    const dataLine = event
                        .split("\n")
                        .find((line) => line.startsWith("data: "));

                    if (!dataLine) continue;

                    const data = dataLine.slice(6);

                    if (data === "[DONE]") continue;

                    const parsed = JSON.parse(data);

                    if (parsed.error) {
                        throw new Error(parsed.error);
                    }

                    if (parsed.text) {
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === assistantMessage.id
                                    ? { ...msg, content: msg.content + parsed.text }
                                    : msg
                            )
                        );
                    }
                }
            }
        } catch (error) {
            console.error(error);

            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === assistantMessage.id
                        ? { ...msg, content: error.message }
                        : msg
                )
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Floating Chat Button */}
            {!open && (
                <Fab
                    onClick={() => setOpen(true)}
                    aria-label="Open Stock AI Chat"
                    sx={{
                        position: "fixed",
                        bottom: 24,
                        right: 24,
                        zIndex: 1300,
                        width: 60,
                        height: 60,
                        bgcolor: "#7C3AED",
                        color: "#FFFFFF",
                        "&:hover": {
                            bgcolor: "#6D28D9",
                        },
                    }}
                >
                    <Bot size={25} />
                </Fab>
            )}

            {/* Chat Window */}
            {open && (
                <Paper
                    elevation={15}
                    sx={{
                        position: "fixed",
                        bottom: { xs: 0, sm: 24 },
                        right: { xs: 0, sm: 24 },
                        width: { xs: "100%", sm: 390 },
                        height: { xs: "100%", sm: 550 },
                        zIndex: 1301,
                        borderRadius: { xs: 0, sm: 3 },
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        bgcolor: "#111827",
                        color: "#F9FAFB",
                        border: "1px solid #374151",
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            backgroundColor: "#1F2937",
                            color: "white",
                            p: 2,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderBottom: "1px solid #374151",
                        }}
                    >
                        <Stack
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                        >
                            <Avatar
                                sx={{
                                    bgcolor: "#7C3AED",
                                    color: "white",
                                }}
                            >
                                <Bot size={23} />
                            </Avatar>

                            <Box>
                                <Typography fontWeight="bold">
                                    Market Mind
                                </Typography>

                                <Typography
                                    variant="caption"
                                    sx={{ color: "#9CA3AF" }}
                                >
                                    Your Smart Market Companion
                                </Typography>
                            </Box>
                        </Stack>

                        <Box sx={{ textAlign: "right" }}>
                            <Typography
                                fontSize={12}
                                fontWeight={600}
                                color="#C4B5FD"
                            >
                                {remaining}/5 questions left
                            </Typography>

                            <IconButton
                                onClick={() => setOpen(false)}
                                sx={{ color: "white", p: 0.5, mt: 0.5 }}
                                aria-label="Close chat"
                            >
                                <X size={21} />
                            </IconButton>
                        </Box>
                    </Box>

                    {/* Messages */}
                    <Box
                        sx={{
                            flex: 1,
                            overflowY: "auto",
                            p: 2,
                            bgcolor: "#111827",
                            "&::-webkit-scrollbar": {
                                width: "5px",
                            },
                            "&::-webkit-scrollbar-thumb": {
                                backgroundColor: "#374151",
                                borderRadius: 5,
                            },
                        }}
                    >

                        {messages.map((msg, index) => (
                            <Box
                            key={msg.id}
                                sx={{
                                    display: "flex",
                                    justifyContent:
                                        msg.role === "user" ? "flex-end" : "flex-start",
                                    mb: 2,
                                }}
                            >
                                {msg.role === "assistant" && (
                                    <Avatar
                                        sx={{
                                            width: 30,
                                            height: 30,
                                            mr: 1,
                                            bgcolor: "#7C3AED",
                                        }}
                                    >
                                        <Bot size={18} />
                                    </Avatar>
                                )}

                                <Box
                                    sx={{
                                        maxWidth: "85%",
                                        p: 1.5,
                                        borderRadius: 2.5,
                                        bgcolor:
                                            msg.role === "user" ? "#6D28D9" : "#1F2937",
                                        color: "#F9FAFB",
                                        border:
                                            msg.role === "assistant"
                                                ? "1px solid #374151"
                                                : "none",
                                    }}
                                >
                                    {msg.role === "assistant" ? (
                                        <Box
                                            sx={{
                                                fontSize: 14,
                                                lineHeight: 1.8,
                                                overflowWrap: "anywhere",

                                                "& p": { margin: "0 0 12px" },
                                                "& h1, & h2, & h3": {
                                                    color: "#FFFFFF",
                                                    margin: "14px 0 8px",
                                                },
                                                "& strong": { color: "#FFFFFF" },
                                                "& ul, & ol": { paddingLeft: "22px" },
                                                "& li": { marginBottom: "5px" },

                                                "& code": {
                                                    bgcolor: "#111827",
                                                    color: "#C4B5FD",
                                                    padding: "2px 5px",
                                                    borderRadius: "4px",
                                                },

                                                "& pre": {
                                                    bgcolor: "#0B1120",
                                                    padding: "12px",
                                                    borderRadius: "8px",
                                                    overflowX: "auto",
                                                },

                                                "& pre code": {
                                                    padding: 0,
                                                },

                                                "& table": {
                                                    borderCollapse: "collapse",
                                                    width: "100%",
                                                },

                                                "& th, & td": {
                                                    border: "1px solid #374151",
                                                    padding: "7px",
                                                },
                                            }}
                                        >
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                {msg.content}
                                            </ReactMarkdown>

                                            {loading && index === messages.length - 1 && (
                                                <Box
                                                    component="span"
                                                    sx={{
                                                        display: "inline-block",
                                                        width: "7px",
                                                        height: "16px",
                                                        bgcolor: "#A78BFA",
                                                        ml: 0.5,
                                                        verticalAlign: "middle",
                                                        animation: "blink 1s infinite",
                                                        "@keyframes blink": {
                                                            "50%": { opacity: 0 },
                                                        },
                                                    }}
                                                />
                                            )}
                                        </Box>
                                    ) : (
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                whiteSpace: "pre-wrap",
                                                overflowWrap: "anywhere",
                                                lineHeight: 1.7,
                                            }}
                                        >
                                            {msg.content}
                                        </Typography>
                                    )}
                                </Box>
                            </Box>
                        ))}


                        {loading &&
                            !messages[messages.length - 1]?.content && (
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                    sx={{ ml: 1 }}
                                >
                                    <CircularProgress
                                        size={16}
                                        sx={{ color: "#A78BFA" }}
                                    />

                                    <Typography
                                        variant="caption"
                                        color="#9CA3AF"
                                    >
                                        AI is thinking...
                                    </Typography>
                                </Stack>
                            )}

                        <div ref={bottomRef} />
                    </Box>

                    {/* Input */}
                    <Box
                        sx={{
                            p: 1.5,
                            display: "flex",
                            gap: 1,
                            borderTop: "1px solid #374151",
                            bgcolor: "#1F2937",
                        }}
                    >
                        <TextField
                            fullWidth
                            size="small"
                            placeholder={
                                remaining === 0
                                    ? "Daily question limit reached"
                                    : "Ask about stock market..."
                            }
                            value={message}
                            disabled={loading || remaining === 0}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (
                                    e.key === "Enter" &&
                                    !e.shiftKey
                                ) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    bgcolor: "#111827",
                                    color: "#FFFFFF",
                                    borderRadius: 2.5,
                                    fontSize: 14,
                                    "& fieldset": {
                                        borderColor: "#374151",
                                    },
                                    "&:hover fieldset": {
                                        borderColor: "#8B5CF6",
                                    },
                                    "&.Mui-focused fieldset": {
                                        borderColor: "#8B5CF6",
                                    },
                                },
                                "& input": {
                                    color: "#FFFFFF",
                                },
                                "& input::placeholder": {
                                    color: "#9CA3AF",
                                    opacity: 1,
                                },
                            }}
                        />

                        <IconButton
                            onClick={handleSend}
                            disabled={
                                !message.trim() ||
                                loading ||
                                remaining === 0
                            }
                            aria-label="Send message"
                            sx={{
                                bgcolor: "#7C3AED",
                                color: "white",
                                borderRadius: 2.5,
                                width: 42,
                                height: 42,
                                "&:hover": {
                                    bgcolor: "#6D28D9",
                                },
                                "&.Mui-disabled": {
                                    bgcolor: "#374151",
                                    color: "#6B7280",
                                },
                            }}
                        >
                            <Send size={19} />
                        </IconButton>
                    </Box>

                    <Box
                        sx={{
                            bgcolor: "#1F2937",
                            pb: 1,
                            textAlign: "center",
                        }}
                    >
                        <Typography
                            variant="caption"
                            color="#9CA3AF"
                            fontSize={10}
                        >
                            AI can make mistakes. Verify market information.
                        </Typography>
                    </Box>
                </Paper>
            )}
        </>
    );
};

export default StockAIChat;
