"use client";

import { useEffect } from "react";

/**
 * Kök layout'un kendisi çökerse devreye girer (ör. layout.tsx içindeki
 * headers()/prisma çağrısı patlarsa). error.tsx bu durumu yakalayamaz çünkü
 * o da aynı layout'un altında render edilir. Kendi <html>/<body>'sini
 * taşıması gerekiyor; bu yüzden globals.css'e ve tasarım sistemine
 * güvenmeden, sade inline stille yazıldı.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="tr">
      <body
        style={{
          display: "flex",
          minHeight: "100vh",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "24px",
          background: "#f1f7f2",
          color: "#16211b",
        }}
      >
        <h1 style={{ fontSize: "22px", fontWeight: 600, margin: 0 }}>
          Bir şeyler ters gitti
        </h1>
        <p style={{ marginTop: "8px", maxWidth: "360px", fontSize: "14px", color: "#4c5a52" }}>
          Sayfa yüklenemedi. Lütfen tekrar deneyin.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            marginTop: "20px",
            background: "#0f6b36",
            color: "#ffffff",
            border: "none",
            padding: "12px 24px",
            fontSize: "14px",
            cursor: "pointer",
          }}
        >
          Tekrar Dene
        </button>
      </body>
    </html>
  );
}
