// StrictMode is a React tool that highlights potential problems in development — it renders components twice in dev mode to catch side effects. Doesn't affect production.
import { StrictMode } from "react";
// The modern React 18 way to mount your app to the DOM.
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

// Finds the <div id="root"> in your index.html and mounts your entire React app inside it. That div is the entry point for everything React renders.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
