import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import { ToastRegion } from "@ui-sdk/react/toast";
import { syncColorScheme } from "@/lib/theme";
import { moveLegacyApiKey } from "@/lib/legacy";
import "@/assets/theme.css";

syncColorScheme();
void moveLegacyApiKey();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
    <ToastRegion />
  </React.StrictMode>,
);
