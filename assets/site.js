const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
    nav.classList.toggle("is-open", open);
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Menu";
      nav.classList.remove("is-open");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      toggle.getAttribute("aria-expanded") === "true"
    ) {
      toggle.click();
      toggle.focus();
    }
  });
}

const themeButton = document.querySelector(".theme-toggle");
if (themeButton) {
  const updateTheme = (dark) => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    themeButton.setAttribute("aria-pressed", String(dark));
    themeButton.setAttribute(
      "aria-label",
      dark ? "Switch to light mode" : "Switch to dark mode",
    );
    themeButton.querySelector(".theme-label").textContent = dark
      ? "Light"
      : "Dark";
    themeButton.querySelector("[aria-hidden]").textContent = dark ? "☀" : "☾";
  };
  updateTheme(document.documentElement.dataset.theme === "dark");
  themeButton.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    updateTheme(dark);
    try {
      localStorage.setItem("portfolio-theme", dark ? "dark" : "light");
    } catch {
      /* Theme still works when storage is unavailable. */
    }
  });
}
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const dashboard = document.querySelector("#dashboard");
if (dashboard) {
  const table = document.querySelector("#results table");
  const labels = ["Clear cases", "Human review", "Forced types"];
  dashboard.className = "chooser";
  dashboard.dataset.set = "measure";
  dashboard.innerHTML =
    "<h3>38 synthetic enquiries</h3>" +
    [...table.tBodies[0].rows]
      .map((row, i) => {
        let bars = [...row.cells]
          .slice(1)
          .map((cell, j) => {
            let [count, total] = cell.textContent.split("/").map(Number);
            let pct = ((100 * count) / total).toFixed(1);
            return `<div class="series"><div>${table.rows[0].cells[j + 1].textContent}<strong>${count}/${total} · ${pct}%</strong></div><div class="track"><div style="width:${pct}%"></div></div></div>`;
          })
          .join("");
        return `<article id="measure-${i}"><h4>${labels[i]}</h4><p>${row.cells[0].textContent}. ${i === 2 ? "Lower is better." : "Higher is better."}</p>${bars}</article>`;
      })
      .join("") +
    '<p class="finding">Recommendation · Do not deploy either tested method. <a href="#limits">See limitations ↓</a></p>';
}
for (const group of document.querySelectorAll(".chooser")) {
  const panels = [...group.querySelectorAll("article")];
  const buttons = document.createElement("div");
  buttons.className = "controls";
  function activate(i) {
    panels.forEach((panel, index) => {
      panel.hidden = i !== index;
      buttons.children[index].setAttribute("aria-pressed", String(i === index));
    });
  }
  panels.forEach((panel, i) => {
    const button = document.createElement("button");
    button.textContent = panel.firstElementChild.textContent;
    button.setAttribute("aria-controls", panel.id);
    button.onclick = () => activate(i);
    buttons.append(button);
  });
  panels[0].before(buttons);
  group.classList.add("ready");
  function fromHash() {
    let i = panels.findIndex((p) => "#" + p.id === location.hash);
    if (i >= 0) activate(i);
  }
  activate(0);
  fromHash();
  window.addEventListener("hashchange", fromHash);
  if (group.dataset.set === "stage") {
    document.querySelectorAll(".node").forEach((a, i) =>
      a.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        activate(i);
        history.pushState(null, "", a.hash);
        buttons.children[i].focus({ preventScroll: true });
        group.closest("section").scrollIntoView();
      }),
    );
  }
}
const orbit = document.querySelector(".orbit");
if (orbit) {
  const pause = orbit.querySelector(".pause");
  pause.hidden = false;
  pause.onclick = () => {
    const paused = orbit.classList.toggle("paused");
    pause.setAttribute("aria-label", paused ? "Resume motion" : "Pause motion");
    pause.textContent = paused ? "▷" : "Ⅱ";
    orbit.dispatchEvent(new Event("motion"));
  };
  if (
    !reduce.matches &&
    !navigator.connection?.saveData &&
    "IntersectionObserver" in window
  ) {
    const loader = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;

      loader.disconnect();
      let started = false;
      const load = () => {
        if (started || reduce.matches || orbit.classList.contains("paused"))
          return;
        started = true;
        const start = () =>
          import("./hero.js")
            .then((m) => m.init(orbit, reduce))
            .catch(() => orbit.classList.remove("active"));
        if (window.requestIdleCallback)
          requestIdleCallback(start, { timeout: 1800 });
        else setTimeout(start, 400);
      };
      for (const event of ["pointermove", "touchstart", "keydown"])
        window.addEventListener(event, load, { once: true, passive: true });
    });
    loader.observe(orbit);
  }
}
if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("seen");
          reveal.unobserve(entry.target);
        }
      }),
    { threshold: 0.04 },
  );
  document
    .querySelectorAll(".timeline li,.case-section,.section-head,.flow")
    .forEach((el) => reveal.observe(el));
}
if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
  document.querySelectorAll(".project-card").forEach((card) => {
    card.onpointermove = (e) => {
      if (reduce.matches) return;
      const r = card.getBoundingClientRect();
      card.style.transform = `perspective(1050px) rotateY(${6 * ((e.clientX - r.left) / r.width - 0.5)}deg) rotateX(${6 * (0.5 - (e.clientY - r.top) / r.height)}deg) translateY(-4px)`;
    };
    card.onpointerleave = () => (card.style.transform = "");
  });
}
document.addEventListener("click", (e) => {
  if (
    nav.classList.contains("is-open") &&
    !nav.contains(e.target) &&
    !toggle.contains(e.target)
  )
    toggle.click();
});
