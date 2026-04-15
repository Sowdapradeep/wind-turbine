import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WindCore — Intelligent IoT Turbine Monitor',
  description: 'Professional IoT-based local monitoring, control, and maintenance guidance system for micro wind turbines using RPM and vibration sensors.',
  keywords: 'wind turbine, IoT monitoring, RPM sensor, vibration analysis, smart maintenance',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
