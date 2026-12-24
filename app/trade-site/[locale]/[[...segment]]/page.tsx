import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { StructuredData } from "../../../../components/structured-data";
import { CookieSettings, TrackedLink } from "../../../../analytics/components";
import { InquiryForm } from "../../../../components/trade/inquiry-form";
import { copy } from "../../../../lib/trade/content";
import { sourcingConfig } from "../../../../lib/trade/inquiry";
import { isLocale, isTradePage, languages, tradeEmail, tradePath, type Locale, type TradePage } from "../../../../lib/trade/routes";
import { publishedLocales, tradeMetadata, tradeStructuredData } from "../../../../lib/trade/seo";
import "../../display.css";
import "../../trade.css";

type Props = { params: Promise<{ locale: string; segment?: string[] }> };
type T = typeof copy.en;

async function route(params: Props["params"]) {
  const { locale, segment = [] } = await params;
  const page = segment[0] ?? "home";
  if (!isLocale(locale) || !publishedLocales().includes(locale) || segment.length > 1 || !isTradePage(page)) notFound();
  return { locale, page, t:copy[locale] };
}

export async function generateMetadata({ params }: Props) {
  const { locale, page } = await route(params);
  return tradeMetadata(locale, page);
}

const navigation = ["services","industries","how-it-works","about","contact"] as const;
const arrow = <ArrowUpRight size={16} aria-hidden="true" />;
const plainArrow = <ArrowRight size={17} aria-hidden="true" />;
const cookieLabel = { en:"Cookie settings", tr:"Çerez ayarları", ja:"Cookieの設定" };

function QuoteLink({ locale, className = "trade-button" }: { locale: Locale; className?: string }) {
  return <a className={className} href={tradePath(locale,"request-a-quote")}>{copy[locale].quote}{arrow}</a>;
}

function TradeHeader({ locale, page, t }: { locale: Locale; page: TradePage; t: T }) {
  const links = navigation.map((item) => <a key={item} aria-current={item === page ? "page" : undefined} href={tradePath(locale,item)}>{t.nav[item]}</a>);
  return <header className="trade-header"><div className="trade-shell trade-top">
    <a className="trade-wordmark" href={tradePath(locale,"home")} aria-label={`Opervia · ${t.nav.home}`}><i aria-hidden="true" />Opervia</a>
    <nav className="trade-desktop-nav" aria-label={t.menu}>{links}</nav>
    <nav className="trade-languages" aria-label={t.language}>
      {publishedLocales().map((lang) => <a key={lang} href={tradePath(lang,page)} lang={lang} hrefLang={lang} title={languages[lang]}
        aria-label={languages[lang]} aria-current={locale === lang ? "page" : undefined}>{lang.toUpperCase()}</a>)}
    </nav>
    <div className="trade-header-quote"><QuoteLink locale={locale} /></div>
    <details className="trade-mobile-menu"><summary>{t.menu}</summary><nav aria-label={t.menu}>{links}<QuoteLink locale={locale} /></nav></details>
  </div></header>;
}

function TradeFooter({ locale, t }: { locale:Locale; t:T }) {
  return <footer className="trade-footer"><div className="trade-shell">
    <div className="trade-footer-grid">
      <div><a className="trade-wordmark" href={tradePath(locale,"home")}><i aria-hidden="true" />Opervia</a><p>{t.footer}</p></div>
      <nav aria-label={t.menu}>{navigation.map((page) => <a href={tradePath(locale,page)} key={page}>{t.nav[page]}</a>)}</nav>
      <div><TrackedLink href={`mailto:${tradeEmail}`} analyticsEvent="contact_click" parameters={{cta_location:"footer"}}>{tradeEmail}</TrackedLink><div><a href={tradePath(locale,"privacy")}>{t.nav.privacy}</a></div><CookieSettings label={cookieLabel[locale]} /></div>
    </div>
    <div className="trade-copyright">© {new Date().getUTCFullYear()} Opervia</div>
  </div></footer>;
}

function Entries({ items, variant = "" }: { items:T["services"]; variant?:string }) {
  return <div className={`trade-grid ${variant}`}>{items.map(([title,description]) => <article key={title}>
    <h3>{title}</h3><p>{description}</p>
  </article>)}</div>;
}

function Steps({ items }: { items:T["steps"] }) {
  return <ol className="trade-steps">{items.map(([title,description], index) => <li key={title}>
    <span aria-hidden="true">{String(index + 1).padStart(2,"0")}</span><div><h3>{title}</h3><p>{description}</p></div>
  </li>)}</ol>;
}

function Closing({ locale, t }: { locale:Locale; t:T }) {
  return <section className="trade-closing"><div className="trade-shell">
    <div><h2>{t.closing[0]}</h2><p>{t.closing[1]}</p></div><div className="trade-actions"><QuoteLink className="trade-button trade-light-button" locale={locale} />
      <a className="trade-text-link" href={tradePath(locale,"contact")}>{t.nav.contact}{plainArrow}</a></div>
  </div></section>;
}

const freightCaption = { en:"Container terminal", tr:"Konteyner terminali", ja:"コンテナターミナル" };

function Industries({ locale, t }: { locale:Locale; t:T }) {
  return <div className="trade-industries">
    <figure className="trade-freight-image">
      <Image src="/trade/container-freight.webp" alt="" fill sizes="(min-width: 960px) 38vw, (min-width: 720px) 55vw, 100vw" />
      <figcaption>{freightCaption[locale]}</figcaption>
    </figure>
    <Entries items={t.industries} variant="trade-category-grid" />
  </div>;
}

function Home({ locale, t }: { locale:Locale; t:T }) {
  const title = locale === "en" ? <>Connecting Japan <em>to Global Markets.</em></> : t.homeTitle;
  return <>
    <section className="trade-hero"><div className="trade-shell trade-hero-grid">
      <div className="trade-hero-copy"><p className="trade-kicker">{t.tagline}</p><h1>{title}</h1><p className="trade-intro">{t.intro}</p>
        <div className="trade-actions"><QuoteLink locale={locale} /><a className="trade-text-link" href={tradePath(locale,"services")}>{t.learn}{plainArrow}</a></div>
      </div>
      <figure className="trade-hero-image">
        <Image src="/trade/tokyo.webp" alt="" fill sizes="(min-width: 800px) 80vw, 100vw" preload />
        <figcaption><i aria-hidden="true" />{t.photo}</figcaption>
      </figure>
    </div></section>
    <section className="trade-market"><div className="trade-shell">{t.market}</div></section>
    <section className="trade-section trade-shell"><div className="trade-section-heading"><h2>{locale === "en" ? "Our Services" : t.nav.services}</h2><a className="trade-text-link" href={tradePath(locale,"services")}>{t.nav.services}{plainArrow}</a></div><Entries items={t.services} /></section>
    <section className="trade-section trade-tint trade-industry-section"><div className="trade-shell"><div className="trade-section-heading"><h2>{locale === "en" ? "Industries We Explore" : t.nav.industries}</h2><a className="trade-text-link" href={tradePath(locale,"industries")}>{t.nav.industries}{plainArrow}</a></div><Industries locale={locale} t={t} /></div></section>
    <section className="trade-section trade-shell trade-split"><div><h2>{t.nav["how-it-works"]}</h2><a className="trade-text-link" href={tradePath(locale,"how-it-works")}>{t.nav["how-it-works"]}{plainArrow}</a></div><Steps items={t.steps} /></section>
    <section className="trade-section trade-tint"><div className="trade-shell"><div className="trade-section-heading"><h2>{t.why}</h2><a className="trade-text-link" href={tradePath(locale,"about")}>{t.nav.about}{plainArrow}</a></div><Entries items={t.reasons} /></div></section>
    <Closing locale={locale} t={t} />
  </>;
}

function Inquiry({ locale, t }: { locale: Locale; t:T }) {
  const config = sourcingConfig();
  return <div className="trade-shell trade-section trade-inquiry">
    <InquiryForm locale={locale} mode={config.mode} siteKey={config.mode === "live" ? config.turnstileKey : undefined}
      categoryNames={[...t.industries.map(([name]) => name), t.other]} />
    <aside className="trade-contact-aside"><h2>{t.emailLabel}</h2><TrackedLink href={`mailto:${tradeEmail}`} analyticsEvent="contact_click" parameters={{cta_location:"contact_page"}}>{tradeEmail}</TrackedLink><p>{t.contactIntro}</p></aside>
  </div>;
}

function Interior({ locale, page, t }: { locale:Locale; page:Exclude<TradePage,"home">; t:T }) {
  const heading = page === "about" ? t.mission[0] : t.nav[page];
  const description = page === "about" ? t.mission[1] : page === "request-a-quote" ? t.quoteIntro : page === "contact" ? t.contactIntro : t.desc[page];
  const isInquiry = page === "request-a-quote" || page === "contact";
  return <>
    <header className="trade-subhero"><div className="trade-shell">
      <div className="trade-crumb"><a href={tradePath(locale,"home")}>{t.nav.home}</a><span aria-hidden="true">/</span><span>{t.nav[page]}</span></div>
      <h1>{heading}</h1><p>{description}</p>
    </div></header>
    {isInquiry && <Inquiry locale={locale} t={t} />}
    {page === "services" && <div className="trade-shell trade-section"><h2 className="sr-only">{t.nav.services}</h2><Entries items={t.services} /></div>}
    {page === "industries" && <div className="trade-shell trade-section"><h2 className="sr-only">{t.nav.industries}</h2><Industries locale={locale} t={t} /></div>}
    {page === "how-it-works" && <div className="trade-shell trade-section trade-prose"><h2 className="sr-only">{t.nav["how-it-works"]}</h2><Steps items={t.steps} /></div>}
    {page === "about" && <div className="trade-shell trade-section"><p className="trade-mission">{t.aboutMore}</p><div className="trade-section-heading"><h2>{t.why}</h2></div><Entries items={t.reasons} /></div>}
    {page === "privacy" && <div className="trade-shell trade-section trade-prose">{t.policies.map(([title,body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}<a href={`mailto:${tradeEmail}`}>{tradeEmail}</a><div><CookieSettings label={cookieLabel[locale]} /></div></div>}
    {!isInquiry && page !== "privacy" && <Closing locale={locale} t={t} />}
  </>;
}

export default async function TradeScreen({ params }: Props) {
  const { locale, page, t } = await route(params);
  return <div className="trade-site">
    <a className="trade-skip" href="#main">{t.skip}</a>
    <StructuredData data={tradeStructuredData(locale,page)} />
    <TradeHeader locale={locale} page={page} t={t} />
    <main id="main" tabIndex={-1}>{page === "home" ? <Home locale={locale} t={t} /> : <Interior locale={locale} page={page} t={t} />}</main>
    <TradeFooter locale={locale} t={t} />
  </div>;
}
