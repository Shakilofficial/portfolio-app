"use client"

import { useActionState, useEffect, useRef, useState } from "react"

type ActionResult<T> =
  | {
      success: true
      data: T
    }
  | {
      success: false
      error: string
    }

type DetailsData = { email: string; name: string }
type CodeData = { redirectUrl: string }

const NOISE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

const RESEND_COOLDOWN_SECONDS = 30
const FRAUNCES = "var(--font-fraunces), Georgia, serif"

const sendCodeAction = async (
  _prevState: ActionResult<DetailsData> | null,
  formData: FormData
): Promise<ActionResult<DetailsData>> => {
  const email = formData.get("email")?.toString().trim() ?? ""
  const name = formData.get("name")?.toString().trim() ?? ""
  const consent = formData.get("consent")

  if (!email || !name || !consent) {
    return { success: false, error: "Fill in your name and email, and accept the consent." }
  }

  try {
    const response = await fetch("/api/send-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name, consent: consent === "on" }),
    })
    const data = await response.json()

    if (!response.ok || !data.success) {
      return { success: false, error: data.error || "Couldn't send a code. Please try again." }
    }

    return { success: true, data: { email, name } }
  } catch {
    return { success: false, error: "Something went wrong. Please try again." }
  }
}

const verifyCodeAction = async (
  email: string,
  _prevState: ActionResult<CodeData> | null,
  formData: FormData
): Promise<ActionResult<CodeData>> => {
  const code = formData.get("code")?.toString().trim() ?? ""

  if (code.length !== 6) {
    return { success: false, error: "Enter the 6-digit code from your email." }
  }

  try {
    const response = await fetch("/api/verify-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    })
    const data = await response.json()

    if (!response.ok || !data.success) {
      return { success: false, error: data.error || "That code didn't work. Please try again." }
    }

    return { success: true, data: { redirectUrl: data.data.redirectUrl } }
  } catch {
    return { success: false, error: "Something went wrong. Please try again." }
  }
}

const CardShell = ({ children }: { children: React.ReactNode }) => (
  <div className="border-line bg-surface relative w-full max-w-sm border p-6 sm:p-9 lg:p-10">
    {children}
  </div>
)

const ErrorNote = ({ children }: { children: React.ReactNode }) => (
  <div className="border border-[#5c3324] bg-[#2a1912] px-3 py-2 text-xs leading-relaxed text-[#e4b7a3] sm:text-sm">
    {children}
  </div>
)

const SubmitButton = ({
  isPending,
  pendingLabel,
  label,
}: {
  isPending: boolean
  pendingLabel: string
  label: string
}) => (
  <button
    type="submit"
    disabled={isPending}
    className="bg-paper text-ink hover:bg-accent-hover w-full px-4 py-2.5 text-sm font-medium transition-colors active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
  >
    {isPending ? (
      <span className="flex items-center justify-center gap-2">
        <span className="border-ink/30 border-t-ink h-3.5 w-3.5 animate-spin rounded-full border-2" />
        <span>{pendingLabel}</span>
      </span>
    ) : (
      label
    )}
  </button>
)

const DetailsStep = ({ onSent }: { onSent: (data: DetailsData) => void }) => {
  const [state, formAction, isPending] = useActionState(sendCodeAction, null)

  useEffect(() => {
    if (state?.success) onSent(state.data)
  }, [state, onSent])

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2
          className="text-paper text-2xl italic sm:text-[1.75rem]"
          style={{ fontFamily: FRAUNCES }}
        >
          Request access
        </h2>
        <p className="text-paper/55 text-sm leading-relaxed">
          We&apos;ll email a 6-digit code to confirm it&apos;s you — no account, no password.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        {state && !state.success && <ErrorNote>{state.error}</ErrorNote>}

        <div className="space-y-1.5">
          <label htmlFor="name" className="text-paper/70 block text-xs">
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            disabled={isPending}
            className="border-line bg-ink text-paper placeholder:text-paper/30 focus:border-accent w-full border px-3 py-2 text-sm transition-colors focus:outline-none disabled:opacity-50"
            placeholder="Jane Doe"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="text-paper/70 block text-xs">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            disabled={isPending}
            className="border-line bg-ink text-paper placeholder:text-paper/30 focus:border-accent w-full border px-3 py-2 text-sm transition-colors focus:outline-none disabled:opacity-50"
            placeholder="jane@example.com"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            name="consent"
            type="checkbox"
            required
            disabled={isPending}
            className="accent-accent mt-0.5 h-3.5 w-3.5 cursor-pointer"
          />
          <span className="text-paper/50 text-xs leading-snug">
            I consent to receive communications about this portfolio.
          </span>
        </label>

        <SubmitButton isPending={isPending} pendingLabel="Sending code…" label="Send access code" />
      </form>

      <div className="border-line border-t pt-4 text-center">
        <p className="text-paper/50 text-xs">
          Team member?{" "}
          <a
            href="https://vizualgraphics.com/portal/login"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:text-accent-hover underline underline-offset-4 transition-colors"
          >
            Sign in
          </a>
        </p>
      </div>
    </div>
  )
}

const CodeStep = ({ email, onBack }: { email: string; onBack: () => void }) => {
  const boundAction = verifyCodeAction.bind(null, email)
  const [state, formAction, isPending] = useActionState(boundAction, null)
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS)
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent">("idle")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => setCooldown((value) => value - 1), 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  useEffect(() => {
    if (state?.success) {
      setTimeout(() => {
        window.location.href = state.data.redirectUrl
      }, 400)
    }
  }, [state])

  const resend = async () => {
    setResendState("sending")
    try {
      const response = await fetch("/api/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: "there", consent: true }),
      })
      const data = await response.json()
      if (response.ok && data.success) {
        setResendState("sent")
        setCooldown(RESEND_COOLDOWN_SECONDS)
      } else {
        setResendState("idle")
      }
    } catch {
      setResendState("idle")
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-accent text-xs italic" style={{ fontFamily: FRAUNCES }}>
          Check your email
        </p>
        <h2
          className="text-paper text-2xl italic sm:text-[1.75rem]"
          style={{ fontFamily: FRAUNCES }}
        >
          Enter your code
        </h2>
        <p className="text-paper/55 text-sm leading-relaxed">
          We sent a 6-digit code to <span className="text-paper">{email}</span>. It expires in 10
          minutes.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        {state && !state.success && <ErrorNote>{state.error}</ErrorNote>}

        <div className="space-y-1.5">
          <label htmlFor="code" className="text-paper/70 block text-xs">
            Access code
          </label>
          <input
            ref={inputRef}
            id="code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            disabled={isPending}
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "").slice(0, 6)
            }}
            className="border-line bg-ink text-paper focus:border-accent w-full border px-3 py-3 text-center text-2xl font-medium transition-colors focus:outline-none disabled:opacity-50"
            style={{
              letterSpacing: "0.5em",
              fontFamily: "ui-monospace, Menlo, Consolas, monospace",
            }}
            placeholder="000000"
          />
        </div>

        <SubmitButton isPending={isPending} pendingLabel="Verifying…" label="Verify & continue" />
      </form>

      <div className="border-line flex items-center justify-between border-t pt-4">
        <button
          type="button"
          onClick={onBack}
          className="text-paper/50 hover:text-paper/80 text-xs transition-colors"
        >
          Use a different email
        </button>

        <button
          type="button"
          onClick={resend}
          disabled={cooldown > 0 || resendState === "sending"}
          className="text-accent hover:text-accent-hover text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          {resendState === "sending"
            ? "Sending…"
            : cooldown > 0
              ? `Resend in ${cooldown}s`
              : "Resend code"}
        </button>
      </div>
    </div>
  )
}

export default function Home() {
  const [details, setDetails] = useState<DetailsData | null>(null)

  return (
    <main className="bg-ink relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{ backgroundImage: NOISE_BG }}
      />

      <div className="relative mx-auto w-full max-w-5xl">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          {/* Left: editorial intro — hidden below desktop */}
          <div className="hidden flex-col justify-center space-y-8 lg:flex">
            <div className="space-y-5">
              <h1
                className="text-paper text-4xl leading-[1.1] italic lg:text-5xl"
                style={{ fontFamily: FRAUNCES }}
              >
                The portfolio, by invitation.
              </h1>
              <p className="text-paper/55 max-w-md text-base leading-relaxed">
                Retouching, film, and dimensional work — the full collection. Leave your email and
                we&apos;ll send a one-time code to let you in.
              </p>
            </div>

            <ul className="divide-line max-w-md space-y-3 divide-y">
              {[
                "Full-resolution galleries, project by project",
                "A code that's yours alone, valid for this visit",
                "No spam — just the code, once",
              ].map((line) => (
                <li key={line} className="text-paper/50 pt-3 text-sm first:pt-0">
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: access form */}
          <div className="flex w-full justify-center lg:w-auto">
            <CardShell>
              {details ? (
                <CodeStep email={details.email} onBack={() => setDetails(null)} />
              ) : (
                <DetailsStep onSent={setDetails} />
              )}
            </CardShell>
          </div>
        </div>
      </div>
    </main>
  )
}
