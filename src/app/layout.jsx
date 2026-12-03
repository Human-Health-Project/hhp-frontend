import "../index.css";
import "../styles/global.css";

import Header from "../layout/Header";
import Footer from "../layout/Footer";
import Providers from "./providers";
import Script from "next/script";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ||
  "https://humanhealthproject.org";
const gaMeasurementId = "G-00YMG94VV3";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "Human Health Project",
  description:
    "Human Health Project is a peer-to-peer healthcare non-profit helping patients learn from the shared experiences of others.",
  icons: { icon: "/hhp-logo.png" },
  openGraph: {
    type: "website",
    siteName: "Human Health Project",
    title: "Human Health Project",
    description:
      "Peer-to-peer healthcare information, education, and support from Human Health Project.",
  },
  verification: {
    google: "NJKpb_KsHm1rUokM_P36J8yS7OGTJYfBQTfEDIlvggY",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaMeasurementId}');
          `}
        </Script>
      </head>
      <body>
        <Providers>
          <div className="app">
            <Header />
            <main>{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
