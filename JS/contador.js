document.addEventListener("DOMContentLoaded", () => {
  const nums = document.querySelectorAll(".stat__num");
  const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animaciones = new WeakMap(); // guarda la animación activa de cada número

  const formatear = (el, valor) => {
    const dec = Number(el.dataset.decimals || 0);
    const pre = el.dataset.prefix || "";
    const suf = el.dataset.suffix || "";
    el.textContent = pre + valor.toFixed(dec) + suf;
  };

  const detener = (el) => {
    const id = animaciones.get(el);
    if (id) cancelAnimationFrame(id);
    animaciones.delete(el);
  };

  const animar = (el) => {
    detener(el); // evita dos animaciones a la vez
    const meta = Number(el.dataset.target);
    if (reducir) return formatear(el, meta);

    const duracion = 1500;
    const inicio = performance.now();

    const paso = (ahora) => {
      const progreso = Math.min((ahora - inicio) / duracion, 1);
      formatear(el, meta * progreso);
      if (progreso < 1) {
        animaciones.set(el, requestAnimationFrame(paso));
      } else {
        animaciones.delete(el);
      }
    };
    animaciones.set(el, requestAnimationFrame(paso));
  };

  const reiniciar = (el) => {
    detener(el);
    formatear(el, 0);
  };

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) animar(e.target);
      else reiniciar(e.target);
    });
  }, { threshold: 0.5 });

  nums.forEach((n) => observador.observe(n));
});