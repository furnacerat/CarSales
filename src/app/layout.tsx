import type { Metadata } from "next";
import "./globals.css";
import { AppLayout } from "@/components/layout/AppLayout";

export const metadata: Metadata = {
  title: "SalesDrive CRM - Your Personal Sales Command Center",
  description: "A premium CRM for car salespeople. Track customers, follow-ups, and close more deals.",
  icons: {
    icon: "/favicon.ico",
  },
};

import { AIAssistantWidget } from "@/components/ai/AIAssistantWidget";
import { getProfile } from "@/lib/actions/db";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getProfile();

  return (
    <html lang="en">
      <body
        className="antialiased"
        style={{
          '--accent': user?.accentColor || '#3b82f6',
          '--accent-glow': user?.accentColor ? `${user.accentColor}4D` : 'rgba(59, 130, 246, 0.3)'
        } as React.CSSProperties}
      >
        <AppLayout user={user}>{children}</AppLayout>
        <AIAssistantWidget />
      </body>
    </html>
  );
}
