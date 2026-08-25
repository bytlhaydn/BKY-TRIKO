"use client";

import { useEffect, useRef } from "react";

/**
 * Arka plandaki hareketli parçacık alanı.
 *
 * Parçacıklar yavaşça sürüklenir; yakın olanlar ince çizgilerle birleşir.
 * Logodaki iğne-iplik motifine gönderme yapan bir doku oluşturur.
 *
 * Performans ve erişilebilirlik:
 * - Ekrandan çıkınca animasyon durur (IntersectionObserver).
 * - Sekme arka plana alınınca durur (visibilitychange).
 * - "Hareketi azalt" tercihi açıksa tek kare çizilir, animasyon çalışmaz.
 * - Piksel yoğunluğu 2 ile sınırlanır; yüksek DPI ekranlarda gereksiz
 *   dolgu maliyeti oluşmasın.
 */

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
};

const BRAND_RGB = "24, 144, 72"; // #189048 - logodan alınan yeşil
const LINK_DISTANCE = 130;

export function ParticleField({
  className,
  density = 1,
}: {
  className?: string;
  /** 1 = varsayılan yoğunluk. Küçük alanlarda düşürülebilir. */
  density?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    // İç fonksiyonlarda tip daralması korunsun diye açıkça tipli yerel değişken.
    const canvas: HTMLCanvasElement = canvasRef.current;

    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let animationId: number | null = null;
    let isVisible = true;

    function seed() {
      // Alana göre parçacık sayısı; üst sınır mobilde ısınmayı önlüyor.
      const count = Math.min(
        70,
        Math.max(12, Math.round(((width * height) / 18000) * density)),
      );

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        radius: Math.random() * 1.8 + 0.9,
        alpha: Math.random() * 0.35 + 0.25,
      }));
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (width === 0 || height === 0) return;

      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      seed();
      if (motionQuery.matches) draw();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Önce bağlantı çizgileri: parçacıklar üstte kalsın.
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.hypot(dx, dy);
          if (distance > LINK_DISTANCE) continue;

          // Uzaklık arttıkça çizgi siliniyor - iplik gerginliği hissi.
          const strength = (1 - distance / LINK_DISTANCE) * 0.28;
          ctx.strokeStyle = `rgba(${BRAND_RGB}, ${strength})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }

      for (const particle of particles) {
        ctx.fillStyle = `rgba(${BRAND_RGB}, ${particle.alpha})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function step() {
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;

        // Kenardan çıkanı karşı kenardan geri sok: alan hiç boşalmasın.
        if (particle.x < -20) particle.x = width + 20;
        if (particle.x > width + 20) particle.x = -20;
        if (particle.y < -20) particle.y = height + 20;
        if (particle.y > height + 20) particle.y = -20;
      }

      draw();
      animationId = requestAnimationFrame(step);
    }

    function start() {
      if (animationId !== null || motionQuery.matches || !isVisible) return;
      animationId = requestAnimationFrame(step);
    }

    function stop() {
      if (animationId === null) return;
      cancelAnimationFrame(animationId);
      animationId = null;
    }

    function handleVisibility() {
      if (document.hidden) stop();
      else start();
    }

    function handleMotionChange() {
      if (motionQuery.matches) {
        stop();
        draw(); // hareketsiz tek kare
      } else {
        start();
      }
    }

    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    // Ekran dışındayken boşuna kare üretme.
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) start();
        else stop();
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(canvas);

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);

    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      // Tamamen dekoratif; ekran okuyucular ve fare olayları görmezden gelsin.
      style={{ pointerEvents: "none" }}
    />
  );
}
