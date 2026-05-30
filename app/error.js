"use client";

import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("App boundary runtime exception mapped:", error);
  }, [error]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "20px", fontFamily: "sans-serif", textAlign: "center" }}>
      <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#e11d48", margin: "0 0 10px" }}>Something went wrong!</h2>
      <p style={{ color: "#64748b", margin: "0 0 20px" }}>An unexpected server-side or diagnostic rendering error occurred.</p>
      <button
        onClick={() => reset()}
        style={{ padding: "10px 20px", backgroundColor: "#0d9488", color: "white", border: "none", borderRadius: "10px", fontWeight: "bold", cursor: "pointer" }}
      >
        Try again
      </button>
    </div>
  );
}
