import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { ExtensionInstallCard } from "./components/ExtensionInstallCard";

/**
 * Where a member installs the browser extension.
 *
 * The install choices match the browser-specific extension packages.
 */
export default function BrowserExtensionPage() {
  const storeUrl = process.env.NEXT_PUBLIC_EXTENSION_STORE_URL?.trim() || null;

  return (
    <PageContainer>
      <PageHeader
        eyebrow="LSEMS Resources"
        title="Browser Extension"
        subtitle="Install the extension to fill GOV posts from Copy & Open."
      />

      <div className="space-y-6">
        <ExtensionInstallCard
          storeUrl={storeUrl}
        />
      </div>
    </PageContainer>
  );
}
