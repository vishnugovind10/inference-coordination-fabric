import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inference Coordination Fabric",
  description:
    "A deterministic infrastructure observatory for AI inference coordination under congestion, scarcity, and adversarial demand.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
