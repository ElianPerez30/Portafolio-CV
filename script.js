{
  const $ = (id) => document.getElementById(id);
  const crear = (etiqueta, props = {}, ...hijos) => {
    const el = Object.assign(document.createElement(etiqueta), props);
    el.append(...hijos);
    return el;
  };

  /* Menú: marca la sección que se está viendo */
  const enlaces = [...document.querySelectorAll(".lateral li a")];
  const vigia = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      const enlace = enlaces.find((a) => a.hash === "#" + target.id);
      if (isIntersecting) enlace.setAttribute("aria-current", "true");
      else enlace.removeAttribute("aria-current");
    }
  }, { rootMargin: "-45% 0px -54% 0px" });
  for (const a of enlaces) vigia.observe(document.querySelector(a.hash));

  /* Diagrama: une la tabla central con las demás (1 a muchos) */
  const diagrama = $("diagrama");
  const lineas = $("lineas");
  const svg = (etiqueta, atributos, texto = "") => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", etiqueta);
    for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
    el.textContent = texto;
    return el;
  };
  function trazar() {
    const base = diagrama.getBoundingClientRect();
    const caja = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
    };
    const c = caja($("t-ingeniero"));
    const piezas = [];
    const otras = [...diagrama.querySelectorAll(".tabla:not(.centro)")].map(caja);
    const unaColumna = otras.every((o) => Math.abs(o.x - otras[0].x) < 2);
    if (unaColumna) {
      // Celular: un solo hilo baja de tabla en tabla, por detrás de ellas.
      const x = c.x + 28;
      const fin = Math.max(...otras.map((o) => o.y));
      piezas.push(svg("path", { d: `M${x} ${c.y + c.h}V${fin}` }));
    } else {
      for (const o of otras) {
        const alLado = o.x + o.w < c.x || o.x > c.x + c.w;
        if (alLado) {
          const izquierda = o.x < c.x;
          const x1 = izquierda ? c.x : c.x + c.w;
          const x2 = izquierda ? o.x + o.w : o.x;
          const y1 = c.y + c.h * (o.y + o.h / 2 < c.y + c.h / 2 ? 0.35 : 0.65);
          const y2 = o.y + o.h / 2;
          const medio = (x1 + x2) / 2;
          piezas.push(svg("path", { d: `M${x1} ${y1}H${medio}V${y2}H${x2}` }));
          piezas.push(svg("text", { x: x1 + (izquierda ? -14 : 6), y: y1 - 7 }, "1"));
          piezas.push(svg("text", { x: x2 + (izquierda ? 5 : -19), y: y2 - 7 }, "∞"));
        } else {
          // Tableta: la tabla central queda arriba y las líneas bajan por el pasillo del medio.
          const cx = c.x + c.w / 2;
          const x2 = o.x + o.w / 2;
          piezas.push(svg("path", { d: `M${cx} ${c.y + c.h}V${o.y - 28}H${x2}V${o.y}` }));
        }
      }
    }
    lineas.replaceChildren(...piezas);
  }
  new ResizeObserver(trazar).observe(diagrama);
  document.fonts.ready.then(trazar);

  /* Prácticas: cada tema muestra su código y su resultado */
  const SQL = /\b(SELECT|FROM|WHERE|INSERT INTO|VALUES|UPDATE|SET|DELETE|INNER JOIN|AS|ON|ORDER BY|ASC|CREATE DATABASE|CREATE TABLE|ALTER TABLE|ADD|USE|GO|PRIMARY KEY|FOREIGN KEY|REFERENCES|INT|VARCHAR|IS NOT NULL|NOT NULL)\b/;
  const botones = window.PRACTICAS.map((p, i) => {
    const b = crear("button", { type: "button", id: `tema-${i}`, textContent: p.tema, onclick: () => elegir(i) });
    b.setAttribute("role", "tab");
    b.setAttribute("aria-controls", "hoja");
    return b;
  });
  $("temas").append(...botones);

  function elegir(i) {
    const p = window.PRACTICAS[i];
    botones.forEach((b, j) => {
      b.setAttribute("aria-selected", i === j);
      b.tabIndex = i === j ? 0 : -1;
    });
    $("hoja").setAttribute("aria-labelledby", `tema-${i}`);
    $("explica").textContent = p.explica;
    $("codigo").replaceChildren(...p.codigo.split(SQL).map((x, j) => (j % 2 ? crear("b", { textContent: x }) : x)));
    const orden = (el, n) => { el.style.setProperty("--n", n); return el; };
    if (p.filas) {
      const fila = (celda, valores, n) => orden(crear("tr", {}, ...valores.map((v) => crear(celda, { textContent: v }))), n);
      $("resultado").replaceChildren(
        crear("table", {},
          crear("thead", {}, fila("th", p.columnas, 0)),
          crear("tbody", {}, ...p.filas.map((f, n) => fila("td", f, n + 1)))),
        orden(crear("p", { textContent: p.filas.length === 1 ? "1 fila" : `${p.filas.length} filas` }), p.filas.length + 1));
    } else {
      $("resultado").replaceChildren(...p.mensaje.map((m, n) => orden(crear("p", { textContent: m }), n)));
    }
  }
  $("temas").onkeydown = (e) => {
    const paso = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const i = (botones.indexOf(document.activeElement) + paso + botones.length) % botones.length;
    elegir(i);
    botones[i].focus();
  };
  elegir(0);

  /* Formulario: abre el programa de correo con el mensaje listo. Funciona en GitHub Pages, sin servidor. */
  const CORREO = "Perezcastilloelianalexander3@gmail.com";
  const AVISOS = { nombre: "Escribe tu nombre.", asunto: "Elige un asunto.", mensaje: "Escribe tu mensaje." };
  const formulario = $("formulario");
  formulario.noValidate = true; // los avisos en español reemplazan a los del navegador

  function revisar(nombre) {
    const el = formulario.elements[nombre];
    const vale = el.value.trim() !== "";
    el.parentElement.querySelector(".error")?.remove();
    if (vale) {
      el.removeAttribute("aria-invalid");
      el.removeAttribute("aria-describedby");
    } else {
      el.setAttribute("aria-invalid", "true");
      el.setAttribute("aria-describedby", `error-${nombre}`);
      el.after(crear("p", { className: "error", id: `error-${nombre}`, textContent: AVISOS[nombre] }));
    }
    return vale;
  }
  // Después del primer aviso, el campo se vuelve a revisar mientras la persona lo corrige.
  formulario.oninput = (e) => { if (e.target.hasAttribute("aria-invalid")) revisar(e.target.name); };
  formulario.onsubmit = (e) => {
    e.preventDefault();
    const malos = Object.keys(AVISOS).filter((n) => !revisar(n));
    if (malos.length) return formulario.elements[malos[0]].focus();
    const d = Object.fromEntries(new FormData(formulario));
    const cuerpo = [d.mensaje.trim(), "", d.nombre.trim(), d.empresa.trim()].join("\n").trim();
    location.href = `mailto:${CORREO}?subject=${encodeURIComponent(d.asunto)}&body=${encodeURIComponent(cuerpo)}`;
    $("nota").textContent = "Falta un paso: envía el mensaje desde tu correo. Si no se abrió, usa el botón «Copiar correo».";
    $("nota").classList.add("lista");
  };

  /* Copiar correo */
  $("copiar").onclick = async () => {
    const boton = $("copiar");
    try {
      await navigator.clipboard.writeText(CORREO);
      boton.textContent = "Correo copiado";
    } catch {
      boton.textContent = "No se pudo copiar";
    }
    setTimeout(() => (boton.textContent = "Copiar correo"), 2000);
  };
  $("anio").textContent = new Date().getFullYear();
}
