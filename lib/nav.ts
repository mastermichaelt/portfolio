export type PrimaryNavItem = {
  href: string;
  label: string;
};

const ASSISTANT_NAV_ITEM = {
  href: "/assistant",
  label: "Assistant",
} as const satisfies PrimaryNavItem;

/** Primary nav entries excluding assistant; assistant is appended when public generation is enabled. */
const PRIMARY_NAV_WITHOUT_ASSISTANT = [
  { href: "/projects", label: "Projects" },
  { href: "/articles", label: "Articles" },
  { href: "/about", label: "About" },
] as const satisfies readonly PrimaryNavItem[];

/**
 * Full primary nav when public assistant generation is enabled (historical export).
 * Prefer {@link resolvePrimaryNav} for runtime surfaces that respect `ASSISTANT_PUBLIC_ENABLED`.
 */
export const primaryNav = [
  PRIMARY_NAV_WITHOUT_ASSISTANT[0],
  PRIMARY_NAV_WITHOUT_ASSISTANT[1],
  ASSISTANT_NAV_ITEM,
  PRIMARY_NAV_WITHOUT_ASSISTANT[2],
] as const satisfies readonly PrimaryNavItem[];

/**
 * Primary navigation for the site chrome. Hides the assistant entry when public
 * generation is disabled (anything other than explicit `ASSISTANT_PUBLIC_ENABLED=true`).
 */
export function resolvePrimaryNav(publicEnabled: boolean): PrimaryNavItem[] {
  if (publicEnabled) {
    return [...primaryNav];
  }
  return [...PRIMARY_NAV_WITHOUT_ASSISTANT];
}

export function isNavCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
