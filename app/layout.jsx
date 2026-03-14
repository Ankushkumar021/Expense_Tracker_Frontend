import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "Expense Tracker — Smart Financial Management",
  description:
    "Track expenses, visualize spending patterns, and get AI-powered financial insights. Your personal finance companion.",
  keywords: ["expense tracker", "finance", "budgeting", "money management"],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className} suppressHydrationWarning>
        <main>{children}</main>
      </body>
    </html>
  );
}
