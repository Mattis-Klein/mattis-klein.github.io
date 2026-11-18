import { StrictMode, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/syne";
import "@fontsource-variable/outfit";
import { App } from "./App";
import "./styles.css";
import "./bay.css";

const PASSWORD_SHA256 = "e2d47df168fe907438aa41170738a76567e526d9d85863ab130052b9f1094270";
const ACCESS_KEY = "mhm-preview-unlocked-v1";

function PreviewGate() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(ACCESS_KEY) === "yes",
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checking) return;
    setChecking(true);
    setError("");
    try {
      const bytes = new TextEncoder().encode(password);
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      const enteredHash = Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
      if (enteredHash === PASSWORD_SHA256) {
        sessionStorage.setItem(ACCESS_KEY, "yes");
        setUnlocked(true);
      } else {
        setError("Incorrect password. Please try again.");
      }
    } catch {
      setError("Unable to check password in this browser.");
    } finally {
      setChecking(false);
    }
  }

  if (unlocked) return <App />;

  return (
    <div style={{
      minHeight: "100vh", display: "grid", placeItems: "center",
      padding: "24px", background: "#f7f9fc", color: "#142438",
      fontFamily: '"Outfit Variable", Outfit, sans-serif',
    }}>
      <main style={{
        width: "100%", maxWidth: 410, padding: "44px 36px",
        background: "#fff", border: "1px solid #e3eaf1", borderRadius: 18,
        boxShadow: "0 14px 45px rgba(20,36,56,.07)",
      }}>
        <div style={{ fontFamily: '"Syne Variable", Syne, sans-serif', fontSize: 29, fontWeight: 800, letterSpacing: "-.04em" }}>
          MHM Global
        </div>
        <p style={{ color: "#637489", margin: "12px 0 30px", fontSize: 15, lineHeight: 1.6 }}>
          Our website is currently being updated. Authorized preview access only.
        </p>
        <form onSubmit={unlock}>
          <label htmlFor="preview-password" style={{ display: "block", fontSize: 13, fontWeight: 650, marginBottom: 9 }}>
            Preview password
          </label>
          <input id="preview-password" type="password" value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password" required autoFocus
            style={{ width: "100%", boxSizing: "border-box", border: "1px solid #cbd5e1", background: "#fff", color: "#142438", borderRadius: 9, padding: "13px 14px", fontSize: 16 }}
          />
          {error && <p role="alert" style={{ color: "#ac2935", fontSize: 13, margin: "10px 0 0" }}>{error}</p>}
          <button type="submit" disabled={checking}
            style={{ width: "100%", marginTop: 17, padding: "13px 16px", border: 0, borderRadius: 9, color: "white", background: "#173a5e", fontSize: 15, fontWeight: 650, cursor: checking ? "wait" : "pointer" }}>
            {checking ? "Checking…" : "Enter preview"}
          </button>
        </form>
      </main>
    </div>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Missing root element");

createRoot(root).render(
  <StrictMode>
    <PreviewGate />
  </StrictMode>,
);
