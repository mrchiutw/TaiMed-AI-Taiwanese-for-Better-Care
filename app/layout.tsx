import type { Metadata } from "next";
import { headers } from "next/headers";
import { chatGPTSignInPath, chatGPTSignOutPath, getChatGPTUser } from "./chatgpt-auth";
import { LearningProvider } from "./components/LearningProvider";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(protocol + "://" + host);
  const title = "TâiMed | Taiwanese for Better Care";
  const description = "An interactive learning tool that helps medical students and young clinicians communicate with Taiwanese-speaking older adults.";
  return {
    metadataBase,
    title,
    description,
    openGraph: { title, description, images: [{ url: "/og.png", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getChatGPTUser();
  return (
    <html lang="zh-Hant">
      <body>
        <LearningProvider
          viewer={user ? { displayName: user.displayName, email: user.email } : null}
          signInHref={chatGPTSignInPath("/")}
          signOutHref={chatGPTSignOutPath("/")}
        >
          {children}
        </LearningProvider>
      </body>
    </html>
  );
}
