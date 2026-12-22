import type { Metadata } from "next";
import { BodyTheme } from "@/components/BodyTheme";
import { GalleryWorld } from "@/components/GalleryWorld/GalleryWorld";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { GALLERY } from "@/constants/gallery";
import { NAV_ITEMS } from "@/constants/site";
import styles from "./page.module.css";

export const metadata: Metadata = { title: NAV_ITEMS.gallery.label };

export default function GalleryPage() {
  return (
    <main className={styles.page} data-theme="light">
      <BodyTheme theme="light" />
      <style>{`html,body{overflow:hidden;}`}</style>
      <SiteNav active="gallery" />
      <div className={styles.stage}>
        {/* Big title sits behind the drifting photos. */}
        <h1 className={styles.title}>{GALLERY.title}</h1>
        <GalleryWorld
          cards={GALLERY.cards}
          autoDrift={GALLERY.motion.autoDrift}
          driftSpeed={GALLERY.motion.driftSpeed}
          placeholder={GALLERY.placeholder}
          hint={GALLERY.hint}
          tone="soft"
          finish={GALLERY.finish}
        />
      </div>
    </main>
  );
}
