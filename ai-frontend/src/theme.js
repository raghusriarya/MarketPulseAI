import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#0b0f14",
      paper: "#12181f",
    },
    primary: {
      main: "#3d8bfd",
    },
    success: {
      main: "#1faf6a",
    },
    error: {
      main: "#ef5350",
    },
    warning: {
      main: "#e0a106",
    },
    text: {
      primary: "#e7edf4",
      secondary: "#8b9bb0",
    },
    divider: "#243041",
  },
  typography: {
    fontFamily: `"Inter", system-ui, sans-serif`,
    fontSize: 14,
    h5: { fontWeight: 650, letterSpacing: "-0.02em" },
    h6: { fontWeight: 650, letterSpacing: "-0.01em" },
    button: { fontWeight: 600 },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          border: "1px solid #243041",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#0e141b",
        },
      },
    },
  },
});

export default theme;
