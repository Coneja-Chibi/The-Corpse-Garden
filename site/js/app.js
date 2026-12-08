import { parseRoute } from "./domain/router.js";
import { assetUrl } from './asset-url.js';
import { header, footer, noticeMarkup } from "./components/shell.js";
import garden from "./views/garden.js";
import greenhouse from "./views/greenhouse.js";
import guide from "./views/guide.js";
import rolecallGuide from "./views/rolecall-guide.js";
import about from "./views/about.js";
import { mountCustomizer } from "./features/customizer.js";
import { boardDisplay } from "./domain/board.js";
import { createLibrary } from "./features/library.js";
import { createModal } from "./features/modal.js";
import { mountGreenhouse } from "./features/greenhouse.js";
import changelog from "./views/changelog.js";
import { mountChangelog } from "./features/changelog.js";

const main = document.querySelector("#main");
const modal = createModal(document.querySelector("#modal"));
const notices = document.querySelector("#notice");
let catalogue = [],
  current = null,
  controller,
  noticeTimer,
  gardenScroll = 0;
const customizations = new Map();
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});
function notify(text) {
  notices.textContent = text;
  notices.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (notices.hidden = true), 4500);
}
function render() {
  const route = parseRoute(
    location.hash || document.body.dataset.entryRoute || '',
    catalogue.map((p) => p.id),
  );
  const previous = current;
  if (previous?.type === "garden") gardenScroll = scrollY;
  controller?.abort();
  controller = new AbortController();
  modal.close();
  notices.hidden = true;
  document.querySelector("#site-header").innerHTML = header(route.type);
  document.querySelector("#site-footer").innerHTML = footer();
  const preset = catalogue.find((p) => p.id === route.id);
  if (route.type === "garden") main.innerHTML = garden(catalogue);
  else if (route.type === "guide") main.innerHTML = route.edition==='rc'?rolecallGuide(catalogue[0]):guide(catalogue[0]);
  else if (route.type === "about") main.innerHTML = about();
  else if (route.type === "changes") {
    main.innerHTML = changelog(preset);
    mountChangelog(main, preset, controller.signal);
  } else if (route.type === "plant") {
    if (!customizations.has(preset.id)) customizations.set(preset.id, {});
    main.innerHTML = greenhouse(preset, boardDisplay(preset));
    mountGreenhouse(main, controller.signal);
    const state = customizations.get(preset.id);
    const library = createLibrary(main, preset, {
      signal: controller.signal, modal, customization: state,
    });
    mountCustomizer(main, preset, state, controller.signal, library.refreshChoices, modal);
  } else main.innerHTML = noticeMarkup("This plot is unmarked.");
  current = route;
  document.title =
    route.type === "plant" || route.type === "changes"
      ? `${preset.name}${route.type === "changes" ? " changelog" : ""} | The Corpse Garden`
      : route.type === "guide"
        ? `${route.edition==='rc'?'RoleCall':'SillyTavern'} setup guide | The Corpse Garden`
        : route.type === "about"
          ? "About the presets | The Corpse Garden"
          : "The Corpse Garden | Peculiar little presets";
  requestAnimationFrame(() => {
    window.scrollTo({
      top: route.type === "garden" ? gardenScroll : 0,
      behavior: "instant",
    });
    if (previous) {
      const focus =
        route.type === "garden" && previous.type === "plant"
          ? main.querySelector(`#plot-${previous.id}`)
          : main.querySelector("#page-title");
      focus?.focus({ preventScroll: true });
    }
  });
}
main.addEventListener("click", (event) => {
  const jump = event.target.closest("[data-jump]");
  if (jump) {
    event.preventDefault();
    main
      .querySelector(`#${jump.dataset.jump}`)
      ?.scrollIntoView({ behavior: "instant" });
    return;
  }
  if (event.target.closest("[data-empty]"))
    notify(
      "A future experiment is still growing here. Nothing to download yet.",
    );
});
window.addEventListener("hashchange", () => {
  if (catalogue.length) render();
});
try {
  const response = await fetch(assetUrl("data/catalogue.json"), { cache: "no-cache" });
  if (!response.ok) throw Error("Catalogue unavailable");
  const data = await response.json();
  if (
    !Array.isArray(data) ||
    !data.length ||
    data.some(
      (p) =>
        !p ||
        !/^[a-z][a-z0-9-]*$/.test(p.id) ||
        typeof p.name !== "string" ||
        !Array.isArray(p.ingredients) ||
        !Array.isArray(p.personalities),
    )
  )
    throw Error("Invalid catalogue");
  catalogue = data;
  render();
} catch {
  main.innerHTML = noticeMarkup("The garden gate is stuck.");
  const message = document.createElement("p");
  message.className = "load-error";
  message.textContent =
    "The catalogue could not load. Refresh to try again. Original files are also available on GitHub.";
  main.append(message);
  document.querySelector("#site-header").innerHTML = header("garden");
  document.querySelector("#site-footer").innerHTML = footer();
}
