import { loadCustomization } from "./customization-source.js";
import { customizerView } from "../components/customizer.js";
import { boardDisplay } from "../domain/board.js";

export function mountCustomizer(root, preset, state, signal, onChange = () => {}, modal) {
  const panel = root.querySelector("[data-customizer]");
  const revision = (state.revision = (state.revision || 0) + 1);
  const current = () => !signal.aborted && state.revision === revision;
  let loading = false;
  const sync = () => {
    if (!state.model) return;
    const display = boardDisplay(preset, (id) => state.model.selected(id));
    root.querySelector(".mix-status").textContent =
      display.names.join(" + ") || "Choose three minds in the Board section.";
    root.querySelector(".disposition-status").textContent =
      display.dispositionName;
  };
  const draw = () => {
    panel.dataset.active = state.active ? "true" : "false";
    panel.innerHTML = customizerView(state);
    sync();
    onChange();
  };
  const focusStep = () => {
    panel
      .querySelector("#customizer-step-title")
      ?.focus({ preventScroll: true });
    panel.scrollIntoView({ block: "start", behavior: "instant" });
  };
  if (state.active) draw();
  async function start() {
    if (loading) return;
    state.active = true;
    state.error = null;
    if (state.model) {
      draw();
      focusStep();
      return;
    }
    loading = true;
    draw();
    try {
      await loadCustomization(preset, state, signal);
      if (!current()) return;
      draw();
      focusStep();
    } catch (error) {
      if (current()) {
        state.error = error.message;
        draw();
      }
    } finally {
      loading = false;
    }
  }
  root.addEventListener(
    "click",
    (event) => {
      if (event.target.closest("[data-start-customizer]")) {
        start();
        return;
      }
      if (!state.model) return;
      const reply = event.target.closest("[data-open-reply]");
      if (reply) {
        const option = state.model.steps.flatMap(step => step.groups)
          .flatMap(group => group.options).find(option => option.id === reply.dataset.openReply);
        if (option?.displayExample) modal.reply(option);
        return;
      }
      if (event.target.closest("[data-custom-next]")) {
        state.error = state.model.validate(state.model.steps[state.index]);
        if (!state.error) state.index++;
        draw();
        focusStep();
      }
      if (event.target.closest("[data-custom-back]")) {
        state.notice = null;
        state.index = Math.max(0, state.index - 1);
        state.error = null;
        draw();
        focusStep();
      }
      if (event.target.closest("[data-custom-reset]")) {
        state.notice = null;
        state.model.reset();
        state.index = 0;
        state.error = null;
        draw();
        focusStep();
      }
      if (event.target.closest("[data-download-custom]")) {
        try {
          const output = state.model.export();
          const url = URL.createObjectURL(
            new Blob([JSON.stringify(output, null, 2)], {
              type: "application/json",
            }),
          );
          const link = document.createElement("a");
          link.href = url;
          link.download = `${preset.id}-custom.json`;
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          state.error = null;
          state.notice = "Your customized preset has been downloaded.";
          draw();
        } catch (error) {
          state.error = error.message;
          draw();
        }
      }
    },
    { signal },
  );
  root.addEventListener(
    "change",
    (event) => {
      if (!state.model) return;
      const input = event.target;
      state.notice = null;
      if (input.matches("[data-custom-option]")) {
        const id = input.dataset.customOption;
        state.error = state.model.set(id, input.checked);
        draw();
        [...panel.querySelectorAll("[data-custom-option]")]
          .find((option) => option.dataset.customOption === id)
          ?.focus({ preventScroll: true });
      }
      if (input.matches("[data-default-group]")) {
        const group = state.model.steps
          .flatMap((step) => step.groups)
          .find((item) => item.id === input.dataset.defaultGroup);
        for (const option of group.options) state.model.set(option.id, false);
        state.error = null;
        draw();
        panel
          .querySelector(`[data-default-group="${group.id}"]`)
          ?.focus({ preventScroll: true });
      }
    },
    { signal },
  );
  if (state.active && !state.model) start();
}
