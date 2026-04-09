import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import { AuthProvider } from "./contexts/authContext";
import { CollectorProvider } from "./contexts/CollectorProvider.jsx";
import "leaflet/dist/leaflet.css";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CollectorProvider>
        <App />
        </CollectorProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);