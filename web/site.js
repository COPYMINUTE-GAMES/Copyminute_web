// Agrega las fichas oficiales de Wreckdash cuando estén disponibles.
const stores = { play: "", itch: "" };
const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];

const platforms = [
  { name: "Google Play", icon: "googleplay", url: stores.play },
  { name: "itch.io", icon: "itchdotio", url: stores.itch },
];
const available = platforms.filter((store) => store.url);
if (available.length) {
  const pending = platforms.find((store) => !store.url);
  for (const row of all(".stores")) {
    const notice = row.querySelector(".release");
    if (pending) {
      const label = notice.querySelector("[data-en]");
      label.textContent = "Próximamente en " + pending.name;
      label.dataset.en = "Coming soon to " + pending.name;
    } else {
      notice.remove();
    }
    for (const store of available) {
      const link = document.createElement("a");
      link.href = store.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const logo = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      logo.setAttribute("aria-hidden", "true");
      logo.setAttribute("class", "icon");
      const use = document.createElementNS(logo.namespaceURI, "use");
      use.setAttribute("href", "#" + store.icon);
      logo.append(use);
      link.append(logo, store.name);
      row.insertBefore(link, row.querySelector(".release"));
    }
  }
}

const menu = one("#nav");
const toggle = one("#toggle");
const language = one("#language");
const languages = one(".langs");
const feedback = one("#feedback");
const copyButton = one("#copy-email");
const texts = all("[data-en]");
const description = one("meta[name=description]");
const defaultDescription = description.content;
const pageLinks = all("a[data-page]");
for (const el of texts) el.dataset.es = el.textContent;
for (const link of pageLinks) link.dataset.page = link.getAttribute("href");

function setMenu(active) {
  if (!menu) return;
  menu.classList.toggle("show", active);
  toggle.setAttribute("aria-expanded", String(active));
}
function setLanguages(active) {
  language.setAttribute("aria-expanded", String(active));
  languages.hidden = !active;
}
if (toggle)
  toggle.onclick = () => {
    const open = !menu.classList.contains("show");
    setMenu(open);
    if (open) menu.querySelector("a").focus({ preventScroll: true });
  };
language.onclick = () => setLanguages(languages.hidden);
document.addEventListener("click", (event) => {
  if (!event.target.closest("#toggle")) setMenu(false);
  if (!event.target.closest("#language")) setLanguages(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (menu?.classList.contains("show")) toggle.focus();
  if (!languages.hidden) language.focus();
  setMenu(false);
  setLanguages(false);
});
document.addEventListener("focusin", (event) => {
  if (!event.target.closest(".languages")) setLanguages(false);
  if (!event.target.closest("#toggle,#nav")) setMenu(false);
});

function clearFeedback() {
  if (!feedback) return;
  feedback.textContent = "";
  copyButton.classList.remove("success");
}

function translate(lang) {
  const en = lang === "en";
  document.documentElement.lang = lang;
  description.content = en ? description.dataset.description : defaultDescription;
  language.querySelector("b").textContent = lang.toUpperCase();
  texts.forEach((el) => (el.textContent = el.dataset[lang]));
  const imageAlt = en
    ? "Wreckdash: Police Chase · A car chase through the city at sunset"
    : "Wreckdash: Police Chase · Persecución por la ciudad al atardecer";
  for (const [key, value] of [
    ["title", document.title],
    ["description", description.content],
    ["image:alt", imageAlt],
  ]) {
    for (const tag of all(`meta[property="og:${key}"],meta[name="twitter:${key}"]`)) tag.content = value;
  }
  one('meta[property="og:locale"]').content = en ? "en_US" : "es_MX";
  all(".langs button").forEach((el) => el.setAttribute("aria-pressed", String(el.lang === lang)));
  all(".dismiss").forEach((el) => el.setAttribute("aria-label", en ? "Close" : "Cerrar"));
  for (const [selector, es, eng] of [
    ["button.expand", "Ver ilustración", "View artwork"],
    ["#toggle", "Menú", "Menu"],
    ["#nav", "Menú", "Menu"],
  ]) {
    const el = one(selector);
    if (!el) continue;
    el.setAttribute("aria-label", en ? eng : es);
    if (el.title) el.title = en ? eng : es;
  }
  const googlePolicy = one("[data-google-policy]");
  if (googlePolicy) googlePolicy.href = "https://policies.google.com/privacy?hl=" + lang;
  for (const link of pageLinks) {
    link.href = link.dataset.page + (en ? "?lang=en" : "");
  }
  clearFeedback();
}

function initialLanguage() {
  const query = new URLSearchParams(location.search).get("lang");
  if (query === "es" || query === "en") return query;
  try {
    return localStorage.getItem("cmg-lang") === "en" ? "en" : "es";
  } catch {
    return "es";
  }
}
translate(initialLanguage());
for (const option of all(".langs button"))
  option.onclick = () => {
    const lang = option.lang;
    translate(lang);
    try {
      localStorage.setItem("cmg-lang", lang);
    } catch {}
    const url = new URL(location.href);
    if (lang === "en") url.searchParams.set("lang", lang);
    else url.searchParams.delete("lang");
    try {
      history.replaceState(history.state, "", url);
    } catch {}
    setLanguages(false);
    language.focus();
  };
addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  try {
    const saved = localStorage.getItem("cmg-lang");
    if (saved === "en" || saved === "es") translate(saved);
  } catch {}
});

if (menu) {
  const links = all("nav > a");
  function updateNav() {
    let current = links[0];
    const threshold = one("header").offsetHeight + innerHeight * 0.18;
    for (const a of links) if (one(a.hash).getBoundingClientRect().top <= threshold) current = a;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) {
      current =
        location.hash === "#estudio" &&
        one("#estudio").getBoundingClientRect().top >= one("header").offsetHeight - 100
          ? links[2]
          : links.at(-1);
    }
    for (const a of links) {
      if (a === current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  }
  addEventListener("scroll", updateNav, { passive: true });
  addEventListener("resize", () => {
    setMenu(false);
    updateNav();
  });
  addEventListener("load", updateNav);
  addEventListener("hashchange", updateNav);
  updateNav();
}
for (const el of all("[data-open]"))
  el.onclick = () => {
    const dialog = document.getElementById(el.dataset.open);
    dialog.showModal();
    dialog.scrollTop = 0;
  };
for (const dialog of all("dialog")) {
  dialog.querySelector(".dismiss").onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  };
}

async function copyAddress(address) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      return true;
    } catch {}
  }
  const selection = window.getSelection();
  if (!selection) return false;
  const range = document.createRange();
  range.selectNodeContents(address);
  selection.removeAllRanges();
  selection.addRange(range);
  try {
    if (document.execCommand("copy")) {
      selection.removeAllRanges();
      return true;
    }
  } catch {}
  return false;
}

let feedbackTimeout;
if (copyButton)
  copyButton.onclick = async () => {
    clearTimeout(feedbackTimeout);
    const copied = await copyAddress(one(".address"));
    const en = document.documentElement.lang === "en";
    copyButton.classList.toggle("success", copied);
    feedback.textContent = copied
      ? en
        ? "Copied"
        : "Copiado"
      : en
        ? "Select and copy the address manually."
        : "Selecciona y copia el correo manualmente.";
    feedbackTimeout = setTimeout(clearFeedback, copied ? 1800 : 6000);
  };
