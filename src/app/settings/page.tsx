import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountIdentity } from "@/components/account/account-identity";
import { SettingsForm } from "@/components/account/settings-form";
import { SettingsAppearance } from "@/components/account/settings-appearance";
import { WarningIcon, UserIcon } from "@/components/account/settings-icons";
import { defaultMode, defaultMood } from "@/design-system/themes";
import { isColorMode, isThemeId } from "@/design-system/theme-types";
import { reviewerHref } from "@/lib/domain/labels";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Settings",
  description: "Profile, appearance, and account deletion for your Frame account.",
};

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const mood = isThemeId(user.preferences?.theme) ? user.preferences.theme : defaultMood();
  const mode = isColorMode(user.preferences?.colorMode) ? user.preferences.colorMode : defaultMode();

  return (
    <main className="page shell settings-page">
      <div className="settings-layout">
        <header className="settings-intro">
          <p className="kicker">Account</p>
          <h1>Settings</h1>
        </header>
        <AccountIdentity
          displayName={user.profile?.displayName ?? ""}
          username={user.username}
          email={user.email}
          emailVerified={Boolean(user.emailVerified)}
          avatarUrl={user.profile?.avatarUrl ?? null}
          profileHref={user.profile ? reviewerHref(user.profile.slug) : null}
        />
        <section className="settings-section" aria-labelledby="profile-heading">
          <header className="settings-section-head">
            <UserIcon />
            <div>
              <h2 id="profile-heading">Profile</h2>
            </div>
          </header>
          <SettingsForm displayName={user.profile?.displayName ?? ""} bio={user.profile?.bio ?? ""} />
        </section>
        <SettingsAppearance mood={mood} mode={mode} />
        <section className="danger-zone" aria-labelledby="danger-heading">
          <h2 id="danger-heading">
            <WarningIcon />
            Danger zone
          </h2>
          <p>
            Deleting this account signs you out. You will not be able to sign in to it again. This email can be used for a new account. Published evaluations stay on your public reviewer page.
          </p>
          <a className="btn btn-danger-outline" href="/settings/delete-account">
            Delete account
          </a>
        </section>
      </div>
    </main>
  );
}
