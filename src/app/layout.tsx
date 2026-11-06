import { Fraunces } from "next/font/google"
import Image from "next/image"

import "./globals.css"

import type { Metadata } from "next"

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
})

export const metadata: Metadata = {
  title: "Private Portfolio | Vizual Graphics",
  description: "Exclusive portfolio gallery showcasing our latest work.",
  robots: "noindex, nofollow",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`scroll-smooth ${fraunces.variable}`}>
      <body className="flex min-h-full flex-col antialiased" suppressHydrationWarning>
        <div className="flex justify-center pt-6 sm:pt-8">
          <a
            href="https://vizualgraphics.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Vizual Graphics"
          >
            <Image
              src="/brand/vizualgraphics_white.png"
              alt="Vizual Graphics"
              width={2228}
              height={764}
              priority
              className="h-6 w-auto opacity-90 transition-opacity hover:opacity-100 sm:h-7"
            />
          </a>
        </div>
        {children}
      </body>
    </html>
  )
}
