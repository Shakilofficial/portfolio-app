interface ClientTrustListProps {
  /** Distinct client names from the live feed — see uniqueClientNames in
   * lib/portfolio.ts. Renders nothing when empty. */
  names: string[]
}

// Static trust list — plain names, no logos, no marquee. Sourced straight
// from the published feed's own clientName field, so the list always
// matches whatever's actually in the gallery instead of a hand-maintained
// array going stale.
export const ClientTrustList = ({ names }: ClientTrustListProps) => {
  if (names.length === 0) return null

  return (
    <div className="border-line mt-16 border-t pt-10 text-center md:mt-20">
      <p className="text-paper/40 mb-6 text-[10px] font-semibold tracking-[0.35em] uppercase">
        Brands we&apos;ve worked with
      </p>
      <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
        {names.map((name) => (
          <li key={name} className="font-display text-paper/70 text-sm italic sm:text-base">
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}
