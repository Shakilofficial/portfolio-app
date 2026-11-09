"use client"

import { useEffect, useState } from "react"

// Best-effort deterrents for this access-gated gallery. Nothing in a
// browser can stop an OS-level screenshot or screen recording — this isn't
// DRM — but it closes the casual paths: right-click "save image", dragging
// a photo out to the desktop, Ctrl/Cmd+S, print, view-source, and the
// F12/Ctrl+Shift+I devtools shortcuts. The devtools-open check is a rough
// window-size heuristic (undocked devtools, non-Chromium browsers, and
// small/split-screen windows can both false-positive or miss it), so it
// blurs the gallery rather than trying to be airtight.
const DEVTOOLS_GAP_THRESHOLD = 160
const DEVTOOLS_POLL_MS = 1000

export const SecurityGuard = () => {
  const [devtoolsOpen, setDevtoolsOpen] = useState(false)

  useEffect(() => {
    const blockContextMenu = (event: MouseEvent) => event.preventDefault()
    const blockDragStart = (event: DragEvent) => event.preventDefault()

    const blockKeydown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      const mod = event.ctrlKey || event.metaKey
      const blocked =
        key === "f12" ||
        (mod && ["s", "p", "u"].includes(key)) ||
        (mod && event.shiftKey && ["i", "j", "c"].includes(key))
      if (blocked) event.preventDefault()
    }

    document.addEventListener("contextmenu", blockContextMenu)
    document.addEventListener("dragstart", blockDragStart)
    document.addEventListener("keydown", blockKeydown)

    const checkDevtools = () => {
      const widthGap = window.outerWidth - window.innerWidth > DEVTOOLS_GAP_THRESHOLD
      const heightGap = window.outerHeight - window.innerHeight > DEVTOOLS_GAP_THRESHOLD
      setDevtoolsOpen(widthGap || heightGap)
    }
    checkDevtools()
    window.addEventListener("resize", checkDevtools)
    const interval = window.setInterval(checkDevtools, DEVTOOLS_POLL_MS)

    return () => {
      document.removeEventListener("contextmenu", blockContextMenu)
      document.removeEventListener("dragstart", blockDragStart)
      document.removeEventListener("keydown", blockKeydown)
      window.removeEventListener("resize", checkDevtools)
      window.clearInterval(interval)
    }
  }, [])

  if (!devtoolsOpen) return null

  return (
    <div
      aria-hidden
      className="bg-ink/98 fixed inset-0 z-9999 flex items-center justify-center p-6 text-center backdrop-blur-2xl"
    >
      <p className="text-paper/70 max-w-sm text-sm">
        Close developer tools to keep viewing this portfolio.
      </p>
    </div>
  )
}
