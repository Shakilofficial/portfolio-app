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

        <footer className="border-line mt-auto flex justify-center border-t py-6">
          <a
            href="https://vizuallabs.co/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Designed & developed by Vizuallabs.co — agency website"
            className="group border-line hover:border-accent text-paper/55 hover:text-paper inline-flex items-center gap-2 rounded-full border py-1 pr-2.5 pl-3 transition-colors"
          >
            <span className="text-[10px]">Designed &amp; developed by</span>
            <span aria-hidden className="bg-line h-3 w-px" />
            <Image
              src="/brand/vizuallabs-logo-white.png"
              alt="Vizuallabs.co"
              width={3000}
              height={474}
              className="h-2.5 w-auto opacity-80 transition-opacity group-hover:opacity-100"
            />
          </a>
        </footer>
      </body>
    </html>
  )
}
