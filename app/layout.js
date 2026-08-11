import { Inter, Bodoni_Moda } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-bodoni",
  weight: ["400", "500", "600", "700", "800", "900"],
  adjustFontFallback: false,
});

export const metadata = {
  title: "HH Goa PFP Maker ",
  description: "Generate your custom profile picture frame for Hacker House Goa 2026 instantly!",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${bodoni.variable} font-inter antialiased`}>
        {children}
      </body>
    </html>
  );
}

