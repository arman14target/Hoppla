import { MenuHeader } from "@/components/MenuHeader";
import { StoryCard } from "@/components/StoryCard";
import { stories } from "@/lib/data/stories";
import styles from "./page.module.scss";

export const metadata = {
  title: "Hoppla! — Pick a story",
  description: "Help Sago and Sagi find their way around Munich. Learn German through interactive stories.",
};

export default function MenuPage() {
  const availableStories = stories.filter((s) => s.status === "available");
  const comingSoonStories = stories.filter((s) => s.status === "comingSoon");

  return (
    <div className={styles.menu}>
      <MenuHeader />

      <main className={styles.main} role="main">
        <section className={styles.intro}>
          <h1>
            <span lang="de">Hallo!</span> Pick a story.
          </h1>
          <p>Help Sago and Sagi find their way around Munich.</p>
        </section>

        <div className={styles.stories}>
          {availableStories.map((story, index) => (
            <StoryCard
              key={story.id}
              story={story}
              featured={index === 0}
            />
          ))}
          {comingSoonStories.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </main>
    </div>
  );
}
