import Link from "next/link";

export default function NotFound() {
  return <main id="main" tabIndex={-1} className="shell section prose">
    <h1>Page not found</h1>
    <p>Explore our solutions or head back to the Opervia homepage.</p>
    <div className="actions"><Link className="button button-primary" href="/">Back to home</Link><Link className="button button-secondary" href="/solutions">View solutions</Link></div>
  </main>;
}
