import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { registerSW } from "virtual:pwa-register";
import "./index.css";
import App from "./App";

registerSW({
  immediate: true,

  onRegistered(registration) {
    console.log("✅ Service Worker registrado", registration);
  },

  onRegisterError(error) {
    console.error("❌ Error registrando Service Worker", error);
  },

  onOfflineReady() {
    console.log("📦 PlanoVAX listo para funcionar offline");
  },

  onNeedRefresh() {
    console.log("🔄 Hay una nueva versión disponible");
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);