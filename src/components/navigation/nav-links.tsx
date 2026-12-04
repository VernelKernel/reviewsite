"use client";

import { usePathname } from "next/navigation";

type Category = "games" | "movies";

const categories: { href: string; label: string; category: Category }[] = [
  { href: "/games", label: "Games", category: "games" },
  { href: "/movies", label: "Movies", category: "movies" },
];

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function CategoryIcon({ category }: { category: Category }) {
  if (category === "games") {
    return (
      <svg className="nav-category-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path
          d="M7.6 9.1h8.8c1.5 0 2.55.7 3.05 1.85.48 1.1.1 2.4-.95 3.15l-.55.35c-.4.26-.9.05-1.1-.42l-.42-1.08H8.57l-.42 1.08c-.2.47-.7.68-1.1.42l-.55-.35c-1.05-.75-1.43-2.05-.95-3.15.5-1.15 1.55-1.85 3.05-1.85Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M8.15 12.55h2.2M9.25 11.45v2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="15.15" cy="11.85" r="0.85" fill="currentColor" />
        <circle cx="16.75" cy="13.2" r="0.85" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg className="nav-category-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M4.6 10.35h14.8v6.7c0 .95-.75 1.7-1.7 1.7H6.3c-.95 0-1.7-.75-1.7-1.7v-6.7Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M4.15 7.15 7.05 10.35M8.15 6.5l2.9 3.85M12.15 6.5l2.9 3.85M16.2 6.7l2.85 3.65"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3.7 7.35h16.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function CategoryNavLink({
  href,
  label,
  category,
  current,
}: {
  href: string;
  label: string;
  category: Category;
  current: boolean;
}) {
  return (
    <a className={`nav-category nav-category-${category}`} href={href} aria-current={current ? "page" : undefined}>
      <span className="nav-category-clip" aria-hidden="true">
        <span className="nav-category-diamond" />
      </span>
      <span className="nav-category-body">
        <CategoryIcon category={category} />
        <span className="nav-category-label">{label}</span>
      </span>
    </a>
  );
}

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="nav-links" aria-label="Primary">
      {categories.map((link) => (
        <CategoryNavLink key={link.href} {...link} current={isCurrent(pathname, link.href)} />
      ))}
    </nav>
  );
}
