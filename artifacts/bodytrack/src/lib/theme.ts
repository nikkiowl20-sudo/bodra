type Theme = {
  accent: "pink" | "blue" | "gray";
  dark: boolean;
};

export function applyTheme({ accent, dark }: Theme) {
  const root = document.documentElement;
  root.classList.remove("dark");
  root.classList.remove("accent-pink", "accent-blue", "accent-gray");
  if (dark) root.classList.add("dark");
  if (accent === "pink") root.classList.add("accent-pink");
  if (accent === "gray") root.classList.add("accent-gray");
}
