import type { Metadata } from "next";

import commandSeed from "@/app/constants/paperwork/generated/command.json";
import { PaperworkWorkspace } from "@/components/paperwork/paperwork-workspace";
import { PageContainer } from "@/components/ui/page-container";
import type { PaperworkConfig } from "@/lib/paperwork/schema";
import {
  hasMongoPaperworkStore,
  readPaperworkConfig,
} from "@/lib/paperwork/amu-store";

export const metadata: Metadata = {
  title: "Command",
  description: "Command formats and links.",
};

export const dynamic = "force-dynamic";

export default async function CommandPage() {
  let config = commandSeed as PaperworkConfig;
  if (hasMongoPaperworkStore()) {
    try {
      config = await readPaperworkConfig("command", config);
    } catch (error) {
      console.error("Command paperwork database read failed; using the bundled config.", error);
    }
  }

  return (
    <PageContainer>
      <PaperworkWorkspace config={config} />
    </PageContainer>
  );
}
