import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SpaceProvider } from "@/lib/space";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Orbit",
  description: "Calendar, subjects, goals, and notes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <SpaceProvider>{children}</SpaceProvider>
      </body>
    </html>
  );
}
