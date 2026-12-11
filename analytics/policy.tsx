import { CookieSettings } from "./components";

export function AnalyticsPolicy() {
  return <>
    <h2>Cookies and optional measurement</h2>
    <p>We use essential storage to remember your cookie choice for up to 180 days. The same choice applies to <strong>opervia.co</strong> and its subdomains. When optional measurement is available, use Cookie settings to change your choice at any time.</p>
    <p>Analytics and advertising measurement are off by default. If you consent, Google Tag Manager can load tags for the purposes you allow. Analytics measures visits and feature usage. Advertising measurement measures ad performance when advertising tags are configured. Advertising-only consent currently does not load the container. You can allow personalized advertising separately. Google may receive technical information such as your IP address, device information, and cookie identifiers when an enabled tag runs.</p>
    <p>We send predefined product, page, and feature labels and, where available, approved campaign labels. We keep approved campaign attribution for up to 30 minutes. We do not send customer details, uploaded filenames, spreadsheet contents, quotation amounts, costs, margins, or the text you enter to Google Tag Manager.</p>
    <p><CookieSettings /></p>
  </>;
}
