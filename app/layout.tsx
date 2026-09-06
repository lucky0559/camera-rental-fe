import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Camera Rental",
  description: "Browse cameras and lenses available to rent."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

