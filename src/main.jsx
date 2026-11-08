import React from "react";
import { createRoot } from "react-dom/client";
import { CampaignProvider } from "./state/CampaignProvider.jsx";
import App from "./App.jsx";
import "./styles/tokens.css";
import "./styles/styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CampaignProvider>
      <App />
    </CampaignProvider>
  </React.StrictMode>,
);
