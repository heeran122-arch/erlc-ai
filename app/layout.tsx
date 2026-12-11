import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ERLC AI | Your ERLC Creation Assistant",
  description: "An AI-powered workspace for ERLC creators. Plan clothing, ELS, liveries, delivery content, and Roblox development projects.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}