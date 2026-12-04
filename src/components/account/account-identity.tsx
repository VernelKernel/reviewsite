import { CheckIcon } from "./settings-icons";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function safeAvatar(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return url;
  } catch {
    return null;
  }
  return null;
}

export function AccountIdentity({
  displayName,
  username,
  email,
  emailVerified,
  avatarUrl,
  profileHref,
}: {
  displayName: string;
  username: string | null;
  email: string;
  emailVerified: boolean;
  avatarUrl: string | null;
  profileHref: string | null;
}) {
  const name = displayName.trim() || username || "Account";
  const portrait = safeAvatar(avatarUrl);

  return (
    <section className="account-identity" aria-label="Account">
      {portrait ? (
        <img className="account-avatar" src={portrait} alt="" />
      ) : (
        <span className="account-avatar" aria-hidden="true">
          {initials(name)}
        </span>
      )}
      <div className="account-identity-copy">
        <p className="account-identity-name">{name}</p>
        {username ? <p className="meta">@{username}</p> : null}
        <p className="meta">{email}</p>
        <p className={emailVerified ? "account-status account-status-verified" : "account-status"}>
          {emailVerified ? <CheckIcon /> : null}
          {emailVerified ? "Email verified" : "Email not verified"}
        </p>
      </div>
      {profileHref ? (
        <a className="btn btn-secondary" href={profileHref}>
          View profile
        </a>
      ) : null}
    </section>
  );
}
