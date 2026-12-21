import { Chrome, Download, Puzzle } from "lucide-react";

import { Button } from "@/components/ui/button";

type Props = {
  storeUrl: string | null;
};

/** Browser-specific downloads keep each browser's manifest compatible. */
export function ExtensionInstallCard({ storeUrl }: Props) {
  return (
    <section className="panel space-y-6 p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-100 dark:bg-[color-mix(in_oklch,var(--color-cyan-500)_15%,var(--surface))]">
          <Puzzle className="h-5 w-5 text-cyan-700 dark:text-cyan-300" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Install the extension</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Copy &amp; Open fills GOV posts for you to review and submit.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border p-4">
            <h3 className="font-semibold text-foreground">Chrome and Edge</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {storeUrl && (
                <Button asChild>
                  <a href={storeUrl} target="_blank" rel="noreferrer">
                    <Chrome className="mr-2 h-4 w-4" />
                    Install from store
                  </a>
                </Button>
              )}
              <Button asChild variant={storeUrl ? "outline" : "default"}>
                <a href={`/api/extension?t=${Date.now()}`} download>
                  <Download className="mr-2 h-4 w-4" />
                  Download for Chrome / Edge
                </a>
              </Button>
            </div>
            <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Unzip the download and keep the folder in place.</li>
              <li>Open <code>chrome://extensions</code> or <code>edge://extensions</code>.</li>
              <li>Turn on Developer mode, choose Load unpacked, and select the folder containing <code>manifest.json</code>.</li>
            </ol>
          </div>

          <div className="rounded-xl border border-border p-4">
            <h3 className="font-semibold text-foreground">Firefox</h3>
            <Button asChild className="mt-3">
              <a href={`/api/extension?browser=firefox&t=${Date.now()}`} download>
                <Download className="mr-2 h-4 w-4" />
                Download for Firefox
              </a>
            </Button>
            <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Unzip the Firefox download.</li>
              <li>Open <code>about:debugging</code>, then choose This Firefox.</li>
              <li>Choose Load Temporary Add-on and select <code>manifest.json</code> from the unzipped folder.</li>
            </ol>
            <p className="mt-3 text-xs text-muted-foreground">
              Firefox removes temporary add-ons when it closes; load it again after restarting the browser.
            </p>
          </div>
      </div>
    </section>
  );
}
