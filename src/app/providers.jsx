"use client";

import { useEffect } from "react";
import { AuthProvider } from "../context/AuthContext";

const gaMeasurementId = "G-00YMG94VV3";

export default function Providers({ children }) {
  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", gaMeasurementId);
  }, []);

  return <AuthProvider>{children}</AuthProvider>;
}
