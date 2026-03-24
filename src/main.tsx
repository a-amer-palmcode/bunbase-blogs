import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { BunBaseProvider } from "@bunbase/react-sdk";
import { client, localStorageAdapter } from "./lib/bunbase";
import App from "./App";
import "./index.css";

const THEME_KEY = "bb-theme";
const storedTheme = localStorage.getItem(THEME_KEY);
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const initialDark = storedTheme ? storedTheme === "dark" : systemPrefersDark;
document.documentElement.classList.toggle("dark", initialDark);

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

ReactDOM.createRoot(rootElement).render(
  <StrictMode>
    <BunBaseProvider
      client={client}
      cacheStorage={localStorageAdapter}
      clearCacheOnLogout={["posts:", "comments:"]}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </BunBaseProvider>
  </StrictMode>,
);
