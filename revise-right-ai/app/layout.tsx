
import type { Metadata } from "next";
import "./globals.css";
import AuthGuard from "./auth-guard";

export const metadata: Metadata = {
  title: "Revise Right AI",
  description:
    "Your personal AI-powered exam preparation assistant.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthGuard>{children}</AuthGuard>
      </body>
    </html>
  );
}
