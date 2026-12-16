const root = document.documentElement;

const theme = document.querySelector(".theme-controller");
theme.checked = root.dataset.theme === "dark-terminal";
theme.addEventListener("change", () => {
  const mode = theme.checked ? "dark" : "light";
  root.dataset.theme = `${mode}-terminal`;
  localStorage.setItem("theme", mode);
});
theme.addEventListener("keydown", (e) => {
  if (e.key === "Enter") theme.click();
});

const titles = {
  en: "David Román López · Web Developer, Backend & DevOps",
  es: "David Román López · Desarrollador web, backend y DevOps",
};
const setLang = (lang) => {
  root.lang = lang;
  document.title = titles[lang];
  for (const el of document.querySelectorAll("[data-es]")) {
    const attr = el.tagName === "IMG" ? "alt" : "aria-label";
    el.dataset.en ??= el.getAttribute(attr);
    el.setAttribute(attr, el.dataset[lang]);
  }
};
const switchLang = (lang) => {
  localStorage.setItem("lang", lang);
  setLang(lang);
};
setLang(root.lang);
document
  .querySelector("#lang")
  .addEventListener("click", () => switchLang(root.lang === "es" ? "en" : "es"));

const terminal = document.querySelector("#terminal");
const log = document.querySelector("#terminal-log");
const input = document.querySelector("#terminal-input");
const history = [];
let back = 0;

const usage = [
  "whoami",
  "ls",
  "projects",
  "project <n>",
  "experience",
  "stack",
  "contact",
  "github | linkedin | email | cv",
  "theme light | dark",
  "lang en | es",
  "clear",
  "exit",
];
const say = {
  en: {
    welcome: "Type 'help', or use the buttons below.",
    help: [
      "who I am",
      "what is here",
      "list my projects",
      "details and links of one project",
      "where I have worked",
      "what I work with",
      "where to find me",
      "open it (cv: my CV in PDF)",
      "switch the theme",
      "switch the language",
      "clean the screen",
      "close the terminal (or Esc)",
    ],
    files: "projects/  stack/  contact.txt",
    pick: "tap a number or type 'project 1' to see one of them",
    project: (n) => `usage: project <1-${n}>`,
    theme: "usage: theme light | dark",
    lang: "usage: lang en | es",
    opening: "opening",
    unknown: (name) => `command not found: ${name}. Type 'help'.`,
  },
  es: {
    welcome: "Escribe 'help' o usa los botones de abajo.",
    help: [
      "quién soy",
      "qué hay aquí",
      "lista mis proyectos",
      "detalles y enlaces de un proyecto",
      "dónde he trabajado",
      "con qué trabajo",
      "dónde encontrarme",
      "lo abre (cv: mi CV en PDF)",
      "cambia el tema",
      "cambia el idioma",
      "limpia la pantalla",
      "cierra la terminal (o Esc)",
    ],
    files: "proyectos/  stack/  contacto.txt",
    pick: "pulsa un número o escribe 'project 1' para ver uno",
    project: (n) => `uso: project <1-${n}>`,
    theme: "uso: theme light | dark",
    lang: "uso: lang en | es",
    opening: "abriendo",
    unknown: (name) => `no existe el comando: ${name}. Escribe 'help'.`,
  },
};
const t = () => say[root.lang];

const text = (node) => node.innerText.trim().replace(/\s+/g, " ");
const short = (href) => href.replace(/^(https?:\/\/(www\.)?|mailto:)/, "");

const projects = () =>
  [...document.querySelectorAll("#projects article")].map((card) => ({
    name: text(card.querySelector("h3")),
    about: text(card.querySelector("h3 + p")),
    tech: [...card.querySelectorAll("ul li")].map(text),
    links: [...card.querySelectorAll("a.btn")].map((a) => a.href),
  }));
const experience = () =>
  [...document.querySelectorAll("#experience li")].map((li) => [
    text(li.querySelector("h3")),
    text(li.querySelector("p")),
  ]);
const stack = () =>
  [...document.querySelectorAll("#stack h3")].map((h) => [
    text(h).replace("# ", ""),
    [...h.nextElementSibling.children].map(text),
  ]);
const contact = () =>
  [...document.querySelectorAll("#contact a")].map((a) => [
    text(a.firstElementChild),
    a.href,
  ]);

const span = (className, textContent) =>
  Object.assign(document.createElement("span"), { className, textContent });
const link = (href) => {
  const a = Object.assign(document.createElement("a"), {
    href,
    textContent: short(href),
    className: "link link-info",
  });
  if (href.startsWith("http")) Object.assign(a, { target: "_blank", rel: "noopener" });
  return a;
};
const chip = (label, command) => {
  const button = Object.assign(document.createElement("button"), {
    type: "button",
    className: "btn btn-xs",
    textContent: label,
    ariaLabel: command,
  });
  button.dataset.command = command;
  return button;
};

const print = (...parts) => {
  const line = document.createElement("p");
  line.append(...parts);
  log.append(line);
  log.scrollTop = log.scrollHeight;
};

const go = (site) => {
  const [, href] = contact().find(([, href]) => href.includes(site));
  print(`${t().opening} ${short(href)}...`);
  if (href.startsWith("mailto:")) location.href = href;
  else window.open(href, "_blank", "noopener");
};

const commands = {
  help() {
    const wide = log.clientWidth > 480;
    usage.forEach((name, i) =>
      print(span("text-secondary", wide ? name.padEnd(32) : `${name}\n  `), t().help[i]),
    );
  },
  whoami() {
    const [role, about] = [...document.querySelectorAll("#home h1 ~ p")].map(text);
    print(span("font-bold", text(document.querySelector("h1"))));
    print(span("text-success", role));
    print(about);
  },
  ls: () => print(span("text-mint", t().files)),
  projects() {
    projects().forEach((p, i) =>
      print(
        chip(`${i + 1}`, `project ${i + 1}`),
        " ",
        span("font-bold text-secondary", p.name),
        `  ${p.tech.join(", ")}`,
      ),
    );
    print(span("text-dim", t().pick));
  },
  project(n) {
    const list = projects();
    const p = list[n - 1];
    if (!p) return print(t().project(list.length));
    print(span("font-bold text-secondary", p.name));
    print(p.about);
    print(span("text-dim", p.tech.join(" · ")));
    p.links.forEach((href) => print("↗ ", link(href)));
  },
  experience() {
    experience().forEach(([title, about]) =>
      print(span("font-bold text-secondary", title), "\n", about),
    );
  },
  stack() {
    stack().forEach(([group, items]) =>
      print(span("text-dim", `# ${group}`), "\n", items.join("  ")),
    );
  },
  contact() {
    contact().forEach(([label, href]) => print(label.padEnd(10), link(href)));
  },
  github: () => go("github.com"),
  linkedin: () => go("linkedin.com"),
  email: () => go("mailto:"),
  cv: () => go(".pdf"),
  theme(mode) {
    if (mode !== "light" && mode !== "dark") return print(t().theme);
    theme.checked = mode === "dark";
    theme.dispatchEvent(new Event("change"));
  },
  lang(lang) {
    if (lang !== "en" && lang !== "es") return print(t().lang);
    switchLang(lang);
  },
  clear: () => log.replaceChildren(),
  exit: () => terminal.close(),
};

const aliases = {
  "ls -l projects/": "projects",
  "ls -l proyectos/": "projects",
  "ls projects": "projects",
  "ls proyectos": "projects",
  "git log experience": "experience",
  "git log experiencia": "experience",
  "ls stack/": "stack",
  "ls stack": "stack",
  "cat contact.txt": "contact",
  "cat contacto.txt": "contact",
};

const run = (line) => {
  print(span("font-bold text-primary", "❯ "), line);
  const [name, ...args] = (aliases[line] ?? line).split(/\s+/);
  if (!name) return;
  if (Object.hasOwn(commands, name)) commands[name](...args);
  else print(t().unknown(name));
};

document.querySelector("#terminal-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const line = input.value.trim();
  input.value = "";
  if (line) history.push(line);
  back = history.length;
  run(line);
});

terminal.addEventListener("click", (e) => {
  const button = e.target.closest("[data-command]");
  if (button) run(button.dataset.command);
});

input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && back > 0) input.value = history[--back];
  else if (e.key === "ArrowDown" && back < history.length)
    input.value = history[++back] ?? "";
  else if (e.key === "Tab" && input.value) {
    const found = Object.keys(commands).filter((c) => c.startsWith(input.value));
    if (!found.length) return;
    if (found.length === 1) input.value = `${found[0]} `;
    else {
      let i = input.value.length;
      while (found.every((c) => c[i] && c[i] === found[0][i])) i++;
      if (i === input.value.length) print(found.join("  "));
      input.value = found[0].slice(0, i);
    }
  } else return;
  e.preventDefault();
});

const touch = matchMedia("(pointer: coarse)");
const open = () => {
  terminal.showModal();
  if (!log.childElementCount) print(t().welcome);
  if (!touch.matches) input.focus();
};

document.querySelector("#open-terminal").addEventListener("click", open);
document.addEventListener("keydown", (e) => {
  if (e.key === "`" && !terminal.open && !e.target.closest("input, textarea")) {
    e.preventDefault();
    open();
  }
});
