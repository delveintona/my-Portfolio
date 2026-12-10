import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "delveintona — 2026 Portfolio",
  description: "정수민의 영상 촬영 · 기획 · 바이브 코딩 포트폴리오",
  openGraph: {
    title: "delveintona — 2026 Portfolio",
    description: "정수민의 영상 촬영 · 기획 · 바이브 코딩 포트폴리오",
    type: "website",
    locale: "ko_KR",
  },
};

export const viewport = { themeColor: "#0b0b0d", viewportFit: "cover" } as const;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
