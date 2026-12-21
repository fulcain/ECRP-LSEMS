import type { Metadata } from "next";

import commandSeed from "@/app/constants/paperwork/generated/command.json";
import type { PaperworkConfig } from "@/lib/paperwork/schema";
import { PageContainer } from "@/components/ui/page-container";
import {
  hasMongoPaperworkStore,
  readPaperworkConfig,
} from "@/lib/paperwork/amu-store";
import {
  isLoginLogStoreConfigured,
  readLoginEntries,
} from "@/lib/login-store";
import { CommandWorkspace } from "./components/CommandWorkspace";

export const metadata: Metadata = {
  title: "Command",
  description: "Command paperwork formats and login history.",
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

  const logins = await readLoginEntries();
  const loginsConfigured = isLoginLogStoreConfigured();
  const loginsError = !logins.ok
    ? logins.reason === "not-configured"
      ? null
      : "The login log could not be read from the database. Try Refresh."
    : null;

  return (
    <PageContainer>
      <CommandWorkspace
        config={config}
        logins={logins.ok ? logins.entries : []}
        loginsConfigured={loginsConfigured}
        loginsError={loginsError}
      />
    </PageContainer>
  );
}
