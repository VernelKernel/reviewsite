import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth/session";
import { accountVerificationEmailHtml } from "@/lib/mail/send";
import { inclusionReceiptNotice, inclusionRequestNotice, reviewCreatedNotice } from "@/lib/mail/review-notices";

export const metadata: Metadata = {
  title: "Email preview",
  description: "Preview of the account confirmation email.",
  robots: { index: false, follow: false },
};

const SAMPLE_URL = "https://example.com/verify?token=sample";

export default async function EmailPreviewPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return (
      <main className="page shell">
        <p className="kicker">Editor</p>
        <h1>Email preview</h1>
        <p className="lede">Sign in with an editor account to preview the account confirmation email.</p>
      </main>
    );
  }

  return (
    <main className="page shell">
      <div className="account-block account-block-wide">
        <p className="kicker">Editor</p>
        <h1>Account confirmation email</h1>
        <p className="lede">This is a sample. It is not a live confirmation link.</p>
        <iframe className="email-preview" title="Account confirmation email preview" sandbox="" srcDoc={accountVerificationEmailHtml(SAMPLE_URL)} />
        <section className="account-section">
          <h2>Review created</h2>
          <p className="meta">Sent when a review joins the community tally.</p>
          <iframe
            className="email-preview"
            title="Review created email preview"
            sandbox=""
            srcDoc={reviewCreatedNotice({ title: "Hades", reviewUrl: "https://example.com/games/hades/reviews/sample" }).html}
          />
        </section>
        <section className="account-section">
          <h2>Add a title</h2>
          <p className="meta">Sent to the reviewer when they ask for a title that is not in the library. A shorter request goes to the Frame inbox.</p>
          <iframe
            className="email-preview"
            title="Library request receipt preview"
            sandbox=""
            srcDoc={inclusionReceiptNotice({ title: "A game we have not added", accountUrl: "https://example.com/dashboard" }).html}
          />
          <iframe
            className="email-preview"
            title="Library request inbox preview"
            sandbox=""
            srcDoc={
              inclusionRequestNotice({
                title: "A game we have not added",
                kind: "Game",
                platform: "PC",
                genre: "Role-playing",
                email: "reviewer@example.com",
                reviewUrl: "https://example.com/review/sample",
              }).html
            }
          />
        </section>
      </div>
    </main>
  );
}
