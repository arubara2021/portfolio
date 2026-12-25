import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import { siteConfig } from "@/content/site";
import { workProjects } from "@/content/work";
import { ThemeProvider } from "@/components/site/ThemeProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { CinematicAperture } from "@/components/motion/CinematicAperture";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const themeScript = `
(function () {
  var isAdmin = false;
  try {
    var path = window.location.pathname || "/";
    isAdmin = path === "/admin" || path.indexOf("/admin/") === 0;
  } catch (error) {}
  var isMobileCinematic = false;
  try {
    isMobileCinematic = Boolean(
      window.matchMedia && window.matchMedia("(max-width: 768px)").matches
    );
  } catch (error) {}
  var isLight = !isAdmin && !isMobileCinematic;
  try {
    var stored = window.localStorage.getItem("arun-theme");
    if (stored === "light" || stored === "dark") {
      isLight = stored === "light";
    }
  } catch (error) {}
  document.documentElement.classList.toggle("light", isLight);
  document.documentElement.style.colorScheme = isLight ? "light" : "dark";
  try {
    if (/\b(Instagram|FBAN|FBAV)\b/i.test(navigator.userAgent || "")) {
      document.documentElement.classList.add("is-inapp");
    }
  } catch (error) {}
  try {
    var seenAperture = false;
    try {
      seenAperture = Boolean(window.sessionStorage.getItem("arun-aperture-seen"));
    } catch (error) {}
    var reduceMotion = false;
    try {
      reduceMotion = Boolean(
        window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    } catch (error) {}
    if (isAdmin || seenAperture || reduceMotion) {
      document.documentElement.setAttribute("data-aperture", "skip");
    }
  } catch (error) {}
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Arun",
    template: "%s — Arun",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  keywords: [
    "Arun Kumar",
    "AI Systems Engineer",
    "RAG pipelines",
    "agentic systems",
    "AI memory",
    "LLM guardrails",
    "software engineer",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    creator: "@AruBaraa",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#08080a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${geist.variable} ${instrumentSerif.variable}`}
    >
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <noscript>
          <style>{`[data-reveal],[data-hero]{opacity:1!important;transform:none!important;animation:none!important}`}</style>
        </noscript>
        <CinematicAperture index={String(workProjects.length).padStart(2, "0")} />
        <ThemeProvider>
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
