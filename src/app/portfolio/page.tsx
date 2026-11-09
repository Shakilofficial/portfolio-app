import { Suspense } from "react"

import { ClientTrustList } from "@/components/ClientTrustList"
import { PortfolioGallery } from "@/components/PortfolioGallery"
import { getClientLogoNames, getPortfolioItems } from "@/lib/portfolio"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "A gallery of image editing, video, and 3D/CGI projects — open any piece to see the full story.",
}

interface PortfolioPageProps {
  searchParams: Promise<{ item?: string | string[] }>
}

// Dynamic part (request-time search params + feeds) lives inside Suspense so
// the page shell can prerender under cacheComponents. The CTA and client
// list render here too, not in the static shell below, so they can share
// this one Suspense boundary with the gallery.
const GalleryLoader = async ({ searchParams }: PortfolioPageProps) => {
  const [items, clientNames, params] = await Promise.all([
    getPortfolioItems(),
    getClientLogoNames(),
    searchParams,
  ])
  const item = Array.isArray(params.item) ? params.item[0] : params.item

  return (
    <>
      <PortfolioGallery items={items} initialOpenSlug={item} />

      <ClientTrustList names={clientNames} />

      <div className="mt-10 flex flex-col items-center gap-2 text-center md:mt-12">
        <p className="text-paper/55 text-sm">Want work like this for your brand?</p>
        <a
          href="https://vizualgraphics.com/contact"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:text-accent-hover text-sm font-medium underline underline-offset-4 transition-colors"
        >
          Get in touch
        </a>
      </div>
    </>
  )
}

const GallerySkeleton = () => (
  <div className="grid grid-cols-2 gap-0.5 sm:grid-cols-3 lg:grid-cols-4" aria-busy="true">
    {Array.from({ length: 8 }, (_, i) => (
      <div key={i} className="bg-surface aspect-4/5 animate-pulse" />
    ))}
  </div>
)

const PortfolioPage = ({ searchParams }: PortfolioPageProps) => {
  return (
    <main className="bg-ink min-h-screen pt-14 pb-20 md:pt-20 md:pb-28">
      <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-8 lg:px-12">
        {/* Header */}
        <header className="border-line mb-10 flex flex-col gap-4 border-b pb-8 sm:flex-row sm:items-end sm:justify-between md:mb-14">
          <h1
            className="text-paper text-4xl leading-[1.1] italic md:text-5xl"
            style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
          >
            Selected work
          </h1>
          <p className="text-paper/55 max-w-sm text-sm leading-relaxed sm:text-right">
            Image editing, video, and 3D/CGI projects. Open any piece for the full set.
          </p>
        </header>

        {/* Gallery, CTA and client trust list — one data fetch, inside Suspense */}
        <Suspense fallback={<GallerySkeleton />}>
          <GalleryLoader searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  )
}

export default PortfolioPage
