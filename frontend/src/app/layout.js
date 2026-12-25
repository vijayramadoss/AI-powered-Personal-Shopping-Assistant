import { Inter } from "next/font/google";
import { Suspense } from "react";
import AssistantPanel from "@/components/assistant/AssistantPanel";
import PageShell from "@/components/assistant/PageShell";
import CategoryNav from "@/components/layout/CategoryNav";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import StoreOnly from "@/components/layout/StoreOnly";
import { AssistantProvider } from "@/context/AssistantContext";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata = {
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: "Electronics store with a personal shopping assistant",
};

export default function RootLayout({ children }) {
  const top = (
    <>
      <Header />
      <Suspense fallback={<div className="h-10.5 border-b border-line" />}>
        <CategoryNav />
      </Suspense>
    </>
  );
  const bottom = (
    <Suspense>
      <Footer />
    </Suspense>
  );

  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <AssistantProvider>
                <PageShell>
                  {/* The fallback keeps these in place while the address is being read. */}
                  <Suspense fallback={top}>
                    <StoreOnly>{top}</StoreOnly>
                  </Suspense>
                  <main className="flex-1">{children}</main>
                  <Suspense fallback={bottom}>
                    <StoreOnly>{bottom}</StoreOnly>
                  </Suspense>
                </PageShell>
                <Suspense>
                  <AssistantPanel />
                </Suspense>
              </AssistantProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
