export function mountGreenhouse(root, signal) {
  const wall = root.querySelector(".plant-page");
  const window = root.querySelector(".greenhouse-window");
  const align = () => {
    const origin = wall.getBoundingClientRect();
    const pane = window.getBoundingClientRect();
    window.style.setProperty("--glazing-x", `${origin.left - pane.left}px`);
    window.style.setProperty("--glazing-y", `${origin.top - pane.top}px`);
  };
  const observer = new ResizeObserver(align);
  observer.observe(wall);
  observer.observe(window);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  align();
}
