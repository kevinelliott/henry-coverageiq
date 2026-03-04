import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoverageIQ — Coverage Gap Analysis for Insurance Agents",
  description: "Professional coverage gap analysis reports with risk scoring, life event triggers, and cross-sell intelligence. $19/mo, not $500+.",
  openGraph: {
    title: "CoverageIQ — Close More Policies with Gap Analysis",
    description: "Show clients exactly what they're missing. Professional coverage gap reports for independent insurance agents.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-950 text-white">
        {children}
      </body>
    </html>
  );
}
