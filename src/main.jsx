import React from "react";
import ReactDOM from "react-dom/client";
import PoultryFarmApp from "../peternakan-ayam.jsx";

// Polyfill window.storage for browser localStorage
if (!window.storage) {
  window.storage = {
    async get(key) {
      const value = localStorage.getItem(key);
      return value ? { value } : null;
    },
    async set(key, value) {
      localStorage.setItem(key, value);
    },
  };
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PoultryFarmApp />
  </React.StrictMode>
);
