import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/ui/Toast';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: '칸반보드 — 작업을 한눈에',
  description: '할 일, 진행 중, 완료를 드래그 앤 드롭으로 관리하는 칸반보드 앱',
  keywords: ['칸반', 'kanban', '작업 관리', 'to-do', '드래그 앤 드롭'],
  openGraph: {
    title: '칸반보드',
    description: '할 일, 진행 중, 완료를 드래그 앤 드롭으로 관리하는 칸반보드 앱',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-100">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
