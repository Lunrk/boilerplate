import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import { Button, buttonVariants } from "@workspace/ui/components/button";
import { Spinner } from "@workspace/ui/components/spinner";
import { useEffect } from "react";

export function LoadingPage() {
  return (
    <output className="flex items-center gap-2 text-muted-foreground">
      <Spinner role="presentation" aria-label={undefined} />
      Loading…
    </output>
  );
}

export function NotFoundPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <Link to="/" className={buttonVariants({ variant: "outline" })}>
        Back to the home page
      </Link>
    </>
  );
}

/** Shows no details: the message may be meant for developers. */
export function ErrorPage() {
  const router = useRouter();
  const { reset } = useQueryErrorResetBoundary();
  // Lets failed queries run again the next time the route renders.
  useEffect(() => reset(), [reset]);

  return (
    <div role="alert" className="flex flex-col items-start gap-6">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <Button variant="outline" onClick={() => void router.invalidate()}>
        Try again
      </Button>
    </div>
  );
}
