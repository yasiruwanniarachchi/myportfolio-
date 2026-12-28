"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { trackEvent } from "@/lib/trackClient";

interface AnalyticsTrackerProps {
  trackingEnabled: boolean;
  gaMeasurementId?: string;
  clarityProjectId?: string;
}

export default function AnalyticsTracker({
  trackingEnabled,
  gaMeasurementId = "",
  clarityProjectId = "",
}: AnalyticsTrackerProps) {
  const pathname = usePathname();
  const lastTrackedRef = useRef<{ path: string; ts: number }>({
    path: "",
    ts: 0,
  });

  useEffect(() => {
    if (!trackingEnabled) return;
    if (!pathname || pathname.startsWith("/admin")) return;

    const now = Date.now();
    if (
      lastTrackedRef.current.path === pathname &&
      now - lastTrackedRef.current.ts < 2000
    ) {
      return;
    }
    lastTrackedRef.current = { path: pathname, ts: now };

    trackEvent("page_view", null, pathname);
  }, [pathname, trackingEnabled]);

  const cleanGa = /^[A-Za-z0-9_-]{4,40}$/.test(gaMeasurementId.trim())
    ? gaMeasurementId.trim()
    : "";
  const cleanClarity = /^[A-Za-z0-9_-]{4,40}$/.test(clarityProjectId.trim())
    ? clarityProjectId.trim()
    : "";

  const isPublicPage = !pathname || !pathname.startsWith("/admin");

  return (
    <>
      {isPublicPage && cleanGa && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cleanGa)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${cleanGa}', { anonymize_ip: true });`}
          </Script>
        </>
      )}

      {isPublicPage && cleanClarity && (
        <Script id="ms-clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${cleanClarity}");`}
        </Script>
      )}
    </>
  );
}
