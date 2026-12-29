import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { HUB_PREFIX, bootHubFrame } from "./hubFrame";
import { triggerChunkRecoveryReload } from "./lib/lazyWithRetry";

window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  triggerChunkRecoveryReload();
});

if (location.pathname === HUB_PREFIX || location.pathname.startsWith(HUB_PREFIX + "/")) {
  bootHubFrame();
} else {
  createRoot(document.getElementById("root")!).render(<App />);
}
