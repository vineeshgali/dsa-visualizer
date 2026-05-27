import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Algorithmic Mind | AI DSA Visualizer",
  description: "Visualize data structures and algorithms dynamically using AI.",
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
