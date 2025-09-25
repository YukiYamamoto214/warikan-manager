import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

// ← これがないと Tailwind は一切効きません
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
