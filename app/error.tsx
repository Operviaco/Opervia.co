"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main id="main" tabIndex={-1} className="shell section prose">
    <h1>Something went wrong</h1>
    <p>Try opening the page again or return to the Opervia homepage.</p>
    <div className="actions">
      <button className="button button-primary" type="button" onClick={reset}>Try again</button>
      <Link className="button button-secondary" href="/">Back to home</Link>
    </div>
  </main>;
}
