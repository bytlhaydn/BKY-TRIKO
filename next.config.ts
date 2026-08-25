import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // iyzipay, kaynak dosyalarını çalışma anında fs.readdirSync + require ile
  // yüklüyor. Bundler bunu çözemediği için paketi Node'un kendi require'ına
  // bırakıyoruz.
  serverExternalPackages: ["iyzipay"],

  images: {
    // Next 16 yalnızca burada sayılan kalite değerlerine izin veriyor;
    // listede olmayan bir değer istendiğinde görsel 400 ile reddediliyor.
    // 85: hero fotoğrafı gibi büyük ve detaylı görseller için.
    qualities: [75, 85],

    // Yer tutucu görsellerimiz SVG. Next varsayılan olarak SVG optimize etmez;
    // izin verirken script çalıştırmayı engelleyen CSP ile birlikte açıyoruz.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
