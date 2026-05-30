import { useEffect } from "react";

export default function ErrorPage({ statusCode }) {
  useEffect(() => {
    console.log(`Global diagnostic code captured: ${statusCode}`);
  }, [statusCode]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "20px", fontFamily: "sans-serif", textAlign: "center", color: "#334155" }}>
      <h1 style={{ fontSize: "5rem", margin: "0", color: "#e11d48", fontWeight: "900" }}>
        {statusCode || "Err"}
      </h1>
      <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", margin: "10px 0 20px" }}>
        An Unexpected Error Occurred
      </h2>
      <p style={{ color: "#64748b", margin: "0 auto 30px", maxWidth: "450px" }}>
        A system-level rendering exception was caught. Our servers are working to automatically optimize the view.
      </p>
      <a href="/" style={{ padding: "10px 20px", backgroundColor: "#0d9488", color: "white", textDecoration: "none", borderRadius: "10px", fontWeight: "bold" }}>
        Go to Home Registry
      </a>
    </div>
  );
}

ErrorPage.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};
