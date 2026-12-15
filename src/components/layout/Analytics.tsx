"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { analytics, anyAnalyticsConfigured, EVENTS } from "@/config/analytics";
import { getConsent, setConsent, track, type Consent } from "@/lib/tracking";
import { captureAttribution } from "@/lib/attribution";
import Link from "next/link";

/**
 * Loads ad/analytics scripts ONLY after the visitor accepts. Nothing loads for integrations with no ID configured.
 * Also fires the single landing_page_view event.
 */
export function Analytics() {
  const [consent, setC] = useState<Consent>("unset");

  useEffect(() => {
    captureAttribution();
    setC(getConsent());
    const on = (e: Event) => setC((e as CustomEvent).detail as Consent);
    window.addEventListener("sru:consent", on);
    return () => window.removeEventListener("sru:consent", on);
  }, []);

  useEffect(() => {
    if (consent !== "granted") return;
    const t = setTimeout(() => track(EVENTS.pageView, {}, "landing"), 1500);
    return () => clearTimeout(t);
  }, [consent]);

  if (!anyAnalyticsConfigured) return null;

  const { gtmId, ga4Id, metaPixelId, googleAdsId, clarityId } = analytics;
  const loadGtag = !gtmId && (ga4Id || googleAdsId);

  return (
    <>
      {consent === "unset" && <ConsentBanner />}
      {consent === "granted" && (
        <>
          {gtmId && (
            <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}</Script>
          )}
          {loadGtag && (
            <>
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id || googleAdsId}`} strategy="afterInteractive" />
              <Script id="gtag-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());${ga4Id ? `gtag('config','${ga4Id}');` : ""}${googleAdsId ? `gtag('config','${googleAdsId}');` : ""}`}</Script>
            </>
          )}
          {metaPixelId && (
            <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`}</Script>
          )}
          {clarityId && (
            <Script id="clarity" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}</Script>
          )}
        </>
      )}
    </>
  );
}

function ConsentBanner() {
  return (
    <div role="region" aria-label="Cookie and analytics preferences" className="fixed inset-x-3 bottom-[84px] z-[70] flex flex-col gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-soft sm:flex-row sm:items-center sm:gap-5 md:bottom-5 md:left-1/2 md:right-auto md:w-[min(720px,calc(100vw-440px))] md:-translate-x-1/2 md:px-5">
      <p className="text-[12.5px] leading-relaxed text-muted">
        We use analytics and advertising cookies to see which campaigns reach students. They stay off until you choose.{" "}
        <Link href="/privacy" className="font-semibold text-crimson underline underline-offset-2">Privacy Policy</Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <button onClick={() => setConsent("granted")} className="btn-primary !min-h-[40px] flex-1 !px-5 !text-[13px] sm:flex-none">Accept</button>
        <button onClick={() => setConsent("denied")} className="btn-ghost !min-h-[40px] flex-1 !px-5 !text-[13px] sm:flex-none">Decline</button>
      </div>
    </div>
  );
}
