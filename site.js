(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const make = (tag, props = {}, ...kids) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...kids);
    return el;
  };

  /* Menu on small screens */
  const menu = $(".menu"), nav = $(".nav");
  const openMenu = (open) => {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
  };
  menu.addEventListener("click", () => {
    openMenu(!nav.classList.contains("open"));
    if (nav.classList.contains("open")) $("a", nav).focus();
  });
  nav.addEventListener("click", () => openMenu(false));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { openMenu(false); menu.focus(); }
  });

  /* Hero: one pass through the examples, under five seconds, then it rests. */
  const rows = $$(".lattice g");
  const light = (n) => rows.forEach((g, i) => g.classList.toggle("on", i === n));
  let timer = 0;
  if (!calm.matches) {
    let n = 0;
    light(0);
    timer = setInterval(() => { n += 1; light(n % rows.length); if (n >= rows.length + 1) clearInterval(timer); }, 620);
  }
  rows.forEach((g, i) => g.addEventListener("pointerenter", () => { clearInterval(timer); light(i); }));

  /* Headings light up once, when they come into view. */
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("lit"); seen.unobserve(e.target); }
  }), { threshold: .6 });
  $$("h1, h2").forEach((h) => seen.observe(h));

  /* Steps: tabs with arrow keys */
  const tabs = $$("[role=tab]");
  const show = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(t));
    t.addEventListener("keydown", (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); show(tabs[(to + tabs.length) % tabs.length], true); }
    });
  });
  show(tabs[0]);

  /* Finder */
  const { kinds, quality } = window.FORMA_FORMATS;
  const kindBox = $("#kinds"), fromBox = $("#from"), outs = $("#outs"), count = $("#count");
  const count2 = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const choice = (group, value, checked, extra) =>
    make("label", {}, make("input", { type: "radio", name: group, value, checked }), value, ...extra);

  const showOuts = (kind, from) => {
    const list = kinds[kind][from];
    const joining = list[0][1] < 0;
    count.textContent = joining ? `${count2(list.length, "way", "ways")} to join them` : `${from}: ${count2(list.length, "conversion", "conversions")}`;
    outs.replaceChildren(...list.map(([to, q, needs]) => make("li", {},
      make("span", { textContent: to }),
      ...(joining ? [] : [make("span", { className: `q q${q}`, textContent: quality[q] })]),
      make("small", { textContent: needs ? `Needs ${needs.replaceAll(", ", " and ")}` : "Built in" }))));
  };
  const showKind = (kind, from) => {
    const names = Object.keys(kinds[kind]);
    from = names.includes(from) ? from : names[0];
    fromBox.replaceChildren(...names.map((n) => choice("from", n, n === from, [])));
    showOuts(kind, from);
  };
  const pickKind = (kind, from) => {
    $$("input", kindBox).forEach((i) => { i.checked = i.value === kind; });
    showKind(kind, from);
  };
  kindBox.replaceChildren(...Object.entries(kinds).map(([kind, froms]) =>
    choice("kind", kind, false, [make("small", { textContent: Object.values(froms).reduce((n, l) => n + l.length, 0) })])));
  kindBox.addEventListener("change", (e) => showKind(e.target.value));
  fromBox.addEventListener("change", (e) => showOuts($("input:checked", kindBox).value, e.target.value));
  $$("[data-kind]").forEach((a) => a.addEventListener("click", () => pickKind(a.dataset.kind, a.dataset.from)));
  pickKind("Pictures", "HEIC image");

  /* Downloads */
  const { folder, files } = window.FORMA_DOWNLOADS;
  if (folder) {
    $$("[data-file]").forEach((slot) => {
      const card = slot.closest(".card");
      slot.replaceChildren(make("a", { className: "btn", href: folder + files[slot.dataset.file], textContent: `Download ${card.dataset.name}` }));
    });
  }
  const systems = $$(".pick button");
  const system = (name) => {
    systems.forEach((b) => b.setAttribute("aria-pressed", b.value === name));
    $$(".cards").forEach((c) => { c.hidden = c.id !== name; });
  };
  systems.forEach((b) => b.addEventListener("click", () => system(b.value)));
  system(/Linux|X11/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent) ? "linux" : "windows");
})();
