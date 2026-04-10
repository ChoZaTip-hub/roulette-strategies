import { createRoot } from "react-dom/client";
import App from "./App";
import { initProductionGtag } from "./lib/gtag-init";
import "./index.css";

initProductionGtag();

createRoot(document.getElementById("root")!).render(<App />);
