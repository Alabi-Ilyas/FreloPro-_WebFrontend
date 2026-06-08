import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FreloPro | The Future of Freelancing",
  description: "Experience the most powerful and intuitive platform for modern freelancers. Manage projects, payments, and clients with ease.",
  keywords: ["freelance", "project management", "payments", "productivity"],
  authors: [{ name: "FreloPro Team" }],
  openGraph: {
    title: "FreloPro | The Future of Freelancing",
    description: "The all-in-one platform for modern professionals.",
    type: "website",
  },
};

import { AuthProvider } from "@/context/AuthContext";
import { ReduxProvider } from "@/components/ReduxProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} antialiased`}>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-background text-foreground selection:bg-primary/30 min-h-screen">
        <ReduxProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
