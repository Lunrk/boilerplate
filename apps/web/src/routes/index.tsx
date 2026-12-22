import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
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
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Boilerplate</h1>
        <p className="text-muted-foreground">AI-ready full-stack TypeScript starter kit.</p>
      </div>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>
            <h2>Status</h2>
          </CardTitle>
          <CardDescription>Checked when this page opens.</CardDescription>
        </CardHeader>
        <CardContent>The API is reachable.</CardContent>
      </Card>
    </>
  );
}
