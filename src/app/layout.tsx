import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "azta!",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hu">
      <body>{children}</body>
    </html>
  );
}
