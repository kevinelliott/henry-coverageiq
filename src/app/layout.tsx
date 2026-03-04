import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoverageIQ — Coverage Gap Analysis for Insurance Agents",
  description:
    "Instantly identify coverage gaps in client portfolios. Risk reports, cross-sell recommendations, and coverage scoring for independent insurance agents.",
  openGraph: {
    title: "CoverageIQ — Stop Leaving Money on the Table",
    description:
      "Show clients exactly what they're missing. Professional coverage gap analysis for independent insurance agents.",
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
      <body className="antialiased bg-white text-gray-900">{children}</body>
    </html>
  );
}
