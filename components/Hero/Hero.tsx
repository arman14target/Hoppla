import { Button } from "@/components/Button";
import styles from "./Hero.module.scss";

type HeroProps = {
  displayName: string;
};

export function Hero({ displayName }: HeroProps) {
  return (
    <section className="flex flex-col gap-5">
      <p className={styles.kicker}>Hallo, {displayName}</p>
      <h1 className={`${styles.title} max-w-2xl`}>
        Learn German with short lessons, XP, and a daily streak.
      </h1>
      <p className={`${styles.lead} max-w-xl`}>
        Hoppla is a gamified German app for English speakers. Practice a little
        each day, earn points, and keep your streak alive.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button>Start a lesson</Button>
        <Button variant="ghost">See how XP works</Button>
      </div>
    </section>
  );
}
