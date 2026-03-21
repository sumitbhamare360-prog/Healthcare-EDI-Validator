import "../styles/globals.css";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import AppShell from "@/components/layout/AppShell";
import { createServerComponentClient } from "@/lib/supabase/server";
import FloatingChat from "@/components/chat/FloatingChat";
import StorageBanner from "@/components/layout/StorageBanner";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Healthcare EDI Validator",
  description: "AI-powered X12 EDI parser for 837, 835, 834 transactions",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerComponentClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <StorageBanner />
          <AppShell user={user}>
            {children}
            <FloatingChat />
          </AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
