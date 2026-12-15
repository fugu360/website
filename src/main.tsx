import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/bricolage-grotesque";
import "./index.css";
import "katex/dist/katex.min.css";

createRoot(document.getElementById("root")!).render(<App />);
