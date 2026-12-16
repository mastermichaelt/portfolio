import { PersonJsonLd } from "@/components/PersonJsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { resolveAssistantPublicEnabled } from "@/lib/assistant/api/config";
import { resolvePrimaryNav } from "@/lib/nav";
import { getPortfolioRepository } from "@/lib/portfolio";

export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const profile = await getPortfolioRepository().getProfile();
  const navItems = resolvePrimaryNav(resolveAssistantPublicEnabled());

  return (
    <>
      <PersonJsonLd profile={profile} />
      <SiteHeader email={profile.email} navItems={navItems} />
      {children}
      <SiteFooter profile={profile} />
    </>
  );
}
