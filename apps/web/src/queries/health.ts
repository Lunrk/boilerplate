import { queryOptions } from "@tanstack/react-query";
import { getJson } from "#/api.ts";

export const healthQuery = queryOptions({
  queryKey: ["health"],
  queryFn: ({ signal }) => getJson("/api/health", signal),
});
