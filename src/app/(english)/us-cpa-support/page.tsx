import { CampaignPage } from "@/components/accounting/campaign-page";
import { getPageSeo } from "@/content/seo";
import { createPageMetadata } from "@/lib/seo";

const path = "/us-cpa-support";
export const metadata = createPageMetadata(getPageSeo(path), { path });

export default function CpaSupportPage() {
  return <CampaignPage path={path} />;
}
