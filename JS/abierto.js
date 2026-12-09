(() => {
  const el = document.getElementById("estadoAbierto");
  if (!el) return;

  const ZONA = "America/Bogota";
  // Día: 0 = domingo ... 6 = sábado. [hora de apertura, hora de cierre] en formato 24 h.
  // Si un día no abren, pon null (ejemplo: 1: null).
  const HORARIO = {
    0: [14, 22], 1: [14, 22], 2: [14, 22], 3: [14, 22],
    4: [14, 22], 5: [14, 22], 6: [14, 22],
  };
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const AVISO_MIN = 60; // avisa "cerramos en X min" durante la última hora

  const hora12 = (h) => `${h % 12 || 12}:00 ${h >= 12 ? "p. m." : "a. m."}`;

  const ahoraEnColombia = () => {
    const partes = new Intl.DateTimeFormat("en-US", {
      timeZone: ZONA, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (t) => partes.find((p) => p.type === t).value;
    return {
      dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")),
      min: Number(get("hour")) * 60 + Number(get("minute")),
    };
  };

  const pintar = (clase, texto) => {
    el.className = "estado " + clase;
    el.querySelector(".estado__texto").textContent = texto;
  };

  const actualizar = () => {
    const { dia, min } = ahoraEnColombia();
    const hoy = HORARIO[dia];

    if (hoy) {
      const [abre, cierra] = hoy;
      if (min >= abre * 60 && min < cierra * 60) {
        const faltan = cierra * 60 - min;
        if (faltan <= AVISO_MIN) return pintar("estado--pronto", `Abierto · cerramos en ${faltan} min`);
        return pintar("estado--abierto", `Abierto ahora · cerramos a las ${hora12(cierra)}`);
      }
      if (min < abre * 60) return pintar("estado--cerrado", `Cerrado · abrimos hoy a las ${hora12(abre)}`);
    }

    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7;
      if (HORARIO[d]) {
        const cuando = i === 1 ? "mañana" : `el ${DIAS[d]}`;
        return pintar("estado--cerrado", `Cerrado · abrimos ${cuando} a las ${hora12(HORARIO[d][0])}`);
      }
    }
  };

  actualizar();
  setInterval(actualizar, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) actualizar(); });
})();