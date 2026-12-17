import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TrafficTax — True Rent vs. Commute Life-Days Burned",
  description:
    "Compare 2 Indian metro flats side-by-side: expose hidden cab/fuel cash burn, society maintenance, deposit/brokerage cost, and full 24-hour life-days trapped in traffic.",
  metadataBase: new URL("https://commute.veervikram.in"),
  alternates: {
    canonical: "https://commute.veervikram.in",
  },
  openGraph: {
    title: "TrafficTax — Editorial Financial Autopsy for Indian Metro Renters",
    description:
      "Is that cheaper flat farther from work actually costing you more cash and 15+ full days of your year? Find out on commute.veervikram.in.",
    url: "https://commute.veervikram.in",
    siteName: "TrafficTax",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TrafficTax — True Rent vs. Commute Life-Days Burned",
    description:
      "Calculate your True Monthly Cost, Hourly Self-Wage, and 365-Day Life-Days Burned at commute.veervikram.in",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap"
        />
      </head>
      <body className="bg-[#0B0D11] text-slate-100 font-sans antialiased selection:bg-[#FBBF24] selection:text-[#0B0D11]">
        {children}
      </body>
    </html>
  );
}
