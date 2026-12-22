import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

export function LoadingPage() {
  return <output>Loading…</output>;
}

export function NotFoundPage() {
  return (
    <>
      <h1>Page not found</h1>
      <Link to="/">Back to the home page</Link>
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
    <div role="alert">
      <h1>Something went wrong</h1>
      <button type="button" onClick={() => void router.invalidate()}>
        Try again
      </button>
    </div>
  );
}
