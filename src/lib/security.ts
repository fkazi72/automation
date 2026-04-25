import { getCronSecret } from "@/lib/env";

export const assertCronAuthorized = (incoming: string | null): void => {
  const expected = getCronSecret();
  if (!incoming || incoming !== expected) {
    throw new Error("Unauthorized cron invocation");
  }
};
