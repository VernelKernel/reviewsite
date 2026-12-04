import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DeleteAccountForm } from "@/components/account/delete-account-form";
import { WarningIcon } from "@/components/account/settings-icons";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Delete account",
  description: "Delete your Frame account. Published evaluations stay on the public reviewer page.",
};

export default async function DeleteAccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="page shell settings-page">
      <div className="settings-layout">
        <header className="settings-intro">
          <p className="kicker">Account</p>
          <h1>Delete account</h1>
        </header>
        <section className="danger-zone" aria-labelledby="delete-heading">
          <h2 id="delete-heading">
            <WarningIcon />
            Delete account
          </h2>
          <p>
            You will be signed out and will not be able to sign in to this account again. This email can be used for a new account. Published evaluations stay on your public reviewer page.
          </p>
          <DeleteAccountForm />
        </section>
        <p className="meta">
          <a href="/settings">Back to settings</a>
        </p>
      </div>
    </main>
  );
}
