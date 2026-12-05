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
      </body>
    </html>
  );
}
