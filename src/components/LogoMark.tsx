import type { CSSProperties } from "react";
import { LOGO_MARK } from "@/constants/site";
import styles from "./LogoMark.module.css";

interface Props {
  size?: number;
  className?: string;
}

/**
 * 4×3 pixel mark used in the header. Colours follow currentColor + red.
 * Inside a link, hovering sweeps red in over the currentColor pixels (LogoMark.module.css).
 */
export function LogoMark({ size = 38, className }: Props) {
  return (
    <div
      aria-hidden
      className={className}
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 1,
        width: size,
        flex: "none",
      }}
    >
      {LOGO_MARK.map((cell, i) => (
        <div
          key={i}
          className={cell === 1 ? styles.ink : undefined}
          style={
            {
              aspectRatio: "1",
              background:
                cell === 1 ? "currentColor" : cell === 2 ? "var(--red)" : "transparent",
              "--col": i % 4,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
