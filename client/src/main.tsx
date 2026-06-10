import { createRoot } from "react-dom/client";
import { Router } from "wouter";
import App from "./App";
import { ensureGtagStub } from "./lib/gtag";
import "./index.css";

ensureGtagStub();

createRoot(document.getElementById("root")!).render(
  <Router>
    <App />
  </Router>,
);
