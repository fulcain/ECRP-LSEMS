import { LoadingScreen } from "@/components/ui/loading-screen";

/**
 * The page-level loading state. Server components read the store on every
 * navigation, and this keeps the wait visible instead of leaving the previous
 * page on screen with no sign anything is happening.
 */
export default function Loading() {
  return <LoadingScreen label="Loading page" />;
}
