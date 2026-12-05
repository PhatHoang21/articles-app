import type { ReactNode } from "react";

export const metadata = { title: "Articles" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          maxWidth: 720,
          margin: "2rem auto",
          padding: "0 1rem",
        }}
      >
        <header style={{ marginBottom: "1.5rem" }}>
          <a href="/" style={{ color: "inherit", textDecoration: "none", fontWeight: 600 }}>
            Articles
          </a>
        </header>
        {children}
        <footer
          data-testid="footer"
          style={{ marginTop: "3rem", color: "#888", fontSize: "0.85rem" }}
        >
          articles-app · sample app for the AI-agent PoC
        </footer>
      </body>
    </html>
  );
}
