"use client"

import { Play } from "lucide-react"
import Image from "next/image"
import { useState } from "react"

import { coverUrl, isVideo } from "@/lib/portfolio"

import type { PortfolioItem } from "@/lib/portfolio"

interface PortfolioGalleryCardProps {
  item: PortfolioItem
  onOpen: () => void
}

export const PortfolioGalleryCard = ({ item, onOpen }: PortfolioGalleryCardProps) => {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const cover = failed ? null : coverUrl(item)
  const mediaCount = item.imageUrls.length

  return (
    <button
      type="button"
      onClick={onOpen}
      onContextMenu={(e) => e.preventDefault()}
      data-testid="portfolio-card"
      data-slug={item.slug}
      aria-label={`Open ${item.title}`}
      className="group bg-surface focus-visible:outline-accent relative block aspect-[4/5] w-full touch-manipulation overflow-hidden text-left select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {cover && isVideo(cover) ? (
        <>
          <video
            src={cover}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            muted
            playsInline
            preload="metadata"
            onError={() => setFailed(true)}
            onContextMenu={(e) => e.preventDefault()}
            controlsList="nodownload"
            disablePictureInPicture
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors duration-300 group-hover:bg-black/20">
            <Play className="text-paper/90 h-10 w-10" strokeWidth={1.25} />
          </div>
        </>
      ) : cover ? (
        <Image
          src={cover}
          alt={item.title}
          fill
          draggable={false}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.04] ${loaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          priority={false}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <span
            className="text-paper/10 text-6xl italic"
            style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
          >
            {item.title.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      {/* Caption — revealed on hover/focus only */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <p
          className="text-paper text-base leading-snug italic"
          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
        >
          {item.title}
        </p>
        {mediaCount > 1 && <p className="text-paper/60 mt-0.5 text-xs">{mediaCount} images</p>}
      </div>
    </button>
  )
}
