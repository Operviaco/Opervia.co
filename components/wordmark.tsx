import { site } from "../lib/site";

export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <a className="wordmark" href="#top" onClick={onClick}>
      <span className="brand-symbol" aria-hidden="true" />
      <span>{site.name}<span className="wordmark-period" aria-hidden="true">.</span></span>
    </a>
  );
}
