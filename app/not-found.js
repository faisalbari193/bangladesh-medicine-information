export default function NotFound() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", fontFamily: "sans-serif", color: "#334155", textAlign: "center", padding: "1rem" }}>
      <h1 style={{ fontSize: "4rem", fontWeight: "900", margin: "0", color: "#0d9488" }}>404</h1>
      <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", margin: "10px 0 20px" }}>Page Not Found</h2>
      <p style={{ color: "#64748b", maxWidth: "400px", margin: "0 auto 30px" }}>The medicine record or page directory you requested could not be retrieved from our servers.</p>
      <a href="/" style={{ padding: "10px 20px", backgroundColor: "#0d9488", color: "white", textDecoration: "none", borderRadius: "10px", fontWeight: "bold", boxShadow: "0 4px 6px -1px rgba(13, 148, 136, 0.2)" }}>
        Return to Dashboard
      </a>
    </div>
  );
}
