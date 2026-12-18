import { CampaignPage } from "@/components/accounting/campaign-page";
import { getPageSeo } from "@/content/seo";
import { createPageMetadata } from "@/lib/seo";

const path = "/uae-bank-cleanup";
export const metadata = createPageMetadata(getPageSeo(path), { path });

export default function BankCleanupPage() {
  return <CampaignPage path={path} />;
}
