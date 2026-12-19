import { HeaderSearch } from "./header-search";
import { ModeToggle } from "./mode-toggle";
import { NavLinks } from "./nav-links";
import { SiteMenu, type SiteMenuAccount } from "./site-menu";

export function SiteHeader({
  account = null,
  mood,
  mode,
}: {
  account?: SiteMenuAccount | null;
  mood: string;
  mode: string;
}) {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <a className="brand" href="/">
          <img className="brand-mark" src="/brand/mark.png" alt="" width={40} height={40} />
          <span className="brand-lockup">
            <span className="brand-name">FRAME</span>
            <span className="brand-kicker">Let your review take shape.</span>
          </span>
        </a>
        <NavLinks />
        <div className="header-tools">
          <HeaderSearch />
          <ModeToggle mood={mood} mode={mode} />
          <SiteMenu account={account} />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <p>Frame keeps enjoyment and execution visible.</p>
        <p>A small catalog, on purpose. Pages get better when reviews accumulate.</p>
      </div>
    </footer>
  );
}
