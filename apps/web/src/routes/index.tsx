import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { healthQuery } from "#/queries/health.ts";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await context.queryClient.query({ ...healthQuery, staleTime: "static" });
  },
  component: Home,
});

function Home() {
  useSuspenseQuery(healthQuery);

  return (
    <>
      <h1>Boilerplate</h1>
      <p>The API is reachable.</p>
    </>
  );
}
