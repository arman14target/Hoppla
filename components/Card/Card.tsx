import type { ReactNode } from "react";
import styles from "./Card.module.scss";

type CardProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className }: CardProps) {
  return (
    <section
      className={[styles.card, "flex flex-col gap-3 p-5", className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </section>
  );
}
