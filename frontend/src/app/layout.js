import { Geist } from "next/font/google";
import { Suspense } from "react";
import AssistantPanel from "@/components/assistant/AssistantPanel";
import PageShell from "@/components/assistant/PageShell";
import CategoryNav from "@/components/layout/CategoryNav";
import Header from "@/components/layout/Header";
import { AssistantProvider } from "@/context/AssistantContext";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata = {
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: "Electronics store with a personal shopping assistant",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <AuthProvider>
          <CartProvider>
            <AssistantProvider>
              <PageShell>
                <Header />
                <Suspense fallback={<div className="h-10.5 border-b border-line" />}>
                  <CategoryNav />
                </Suspense>
                <main className="flex-1">{children}</main>
              </PageShell>
              <Suspense>
                <AssistantPanel />
              </Suspense>
            </AssistantProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
