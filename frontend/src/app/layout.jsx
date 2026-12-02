import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/navbar";
const geistSans = Geist({
 variable: "--font-geist-sans",
 subsets: ["latin"],
});
const geistMono = Geist_Mono({
 variable: "--font-geist-mono",
 subsets: ["latin"],
});
export const metadata = {
 title: "Grand Roast — Freelance Coffee",
 description:
  "Order coffee from independent baristas, or earn as one. Grand Roast is a marketplace for great coffee.",
};
export default function RootLayout({ children }) {
 return (
  <html
   lang="en"
   className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
  >
   <body className="min-h-full flex flex-col">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Toaster />
   </body>
  </html>
 );
}
