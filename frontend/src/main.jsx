import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/big-shoulders-stencil-display";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/dm-mono/400.css";
import "./styles.css";
import "./paper.css";
import "./public.css";
import "./dashboard.css";
import "./chat.css";
import "./type.css";
import { AuthProvider } from "./auth";
import App from "./App";
import { initTheme } from "./theme";

initTheme();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
