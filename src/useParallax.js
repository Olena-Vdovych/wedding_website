import { useEffect } from "react";

const prefersReducedMotion = () =>
  Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

// Викликає onFrame не частіше ніж раз на кадр під час прокрутки, поки блок ref близько до екрана.
// Для гостей з вимкненими анімаціями (prefers-reduced-motion) не викликається взагалі: блок просто статичний.
// onFrame має бути стабільною функцією (useCallback або оголошена поза компонентом).
export function useScrollFrame(ref, onFrame) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;
    let raf = 0;
    let near = true;
    const run = () => {
      raf = 0;
      onFrame(el);
    };
    const request = () => {
      if (near && !raf) raf = requestAnimationFrame(run);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        request();
      },
      { rootMargin: "20% 0px" }
    );
    io.observe(el);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    request();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(raf);
    };
  }, [ref, onFrame]);
}

// Перший екран: елементи з data-depth зсуваються на «прокрутка × depth» пікселів.
// > 0 — відстає від сторінки (здається далі), < 0 — випереджає її (хвилі «піднімаються»).
// Використовуємо CSS-властивість translate: вона не конфліктує з transform в анімаціях появи.
export function moveByDepth(el) {
  const scrolled = Math.min(Math.max(-el.getBoundingClientRect().top, 0), el.offsetHeight);
  el.querySelectorAll("[data-depth]").forEach((layer) => {
    layer.style.translate = `0 ${(scrolled * Number(layer.dataset.depth)).toFixed(1)}px`;
  });
}
