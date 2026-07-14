import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { AuthProvider } from "@/lib/firebase/auth";
import { NotificationProvider } from "@/lib/firebase/notifications";
import { DeviceProvider } from "@/lib/devices/deviceContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ignis-Guard | Smart Fire Detection SOC Dashboard",
  description: "Enterprise IoT monitoring command center for real-time fire detection, GPS tracking, and automated emergency dispatches.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <DeviceProvider>
              <NotificationProvider>
                {children}
              </NotificationProvider>
            </DeviceProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

