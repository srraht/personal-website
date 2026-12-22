/** Paints <html>/<body> to match the page theme (avoids light overscroll on dark pages). */
export function BodyTheme({ theme }: { theme: "light" | "dark" }) {
  const bg = theme === "dark" ? "var(--coal)" : "var(--paper)";
  return <style>{`html,body{background:${bg};}`}</style>;
}
