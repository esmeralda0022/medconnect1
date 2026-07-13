import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import AIChatButton from "@/components/chat/AIChatButton";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MedConnect — Find the Right Doctor Instantly",
    template: "%s | MedConnect",
  },
  description:
    "AI-powered doctor discovery and appointment booking for India. Describe your symptoms, get matched with the right specialist, and book in under 60 seconds.",
  keywords: ["doctor booking", "medical appointment", "AI symptom checker", "find doctor India", "online consultation", "MedConnect"],
  authors: [{ name: "MedConnect" }],
  creator: "MedConnect",
  openGraph: {
    type: "website", locale: "en_IN", url: "https://medconnect.vercel.app",
    siteName: "MedConnect",
    title: "MedConnect — Find the Right Doctor Instantly",
    description: "AI-powered doctor discovery and appointment booking for India.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MedConnect — Find the Right Doctor Instantly",
    description: "AI-powered doctor discovery and appointment booking for India.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "MedicalBusiness",
              name: "MedConnect",
              description: "AI-powered doctor discovery and appointment booking platform for India",
              url: "https://medconnect.vercel.app",
              areaServed: "IN",
              availableLanguage: ["English", "Hindi"],
            }),
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <AIChatButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
