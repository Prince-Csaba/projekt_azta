import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Azta ... kurva!",
  description: "Egy kis közös világ a kedvenceinknek, terveinknek és ötleteinknek.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hu">
      <body>{children}</body>
    </html>
  );
}
