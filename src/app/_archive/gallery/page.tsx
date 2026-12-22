import type { Metadata } from "next";
import { BodyTheme } from "@/components/BodyTheme";
import { GalleryWorld } from "@/components/GalleryWorld/GalleryWorld";
import { Header } from "@/components/Header/Header";
import { GALLERY } from "@/constants/gallery";
import { NAV_ITEMS } from "@/constants/site";
import styles from "./page.module.css";

export const metadata: Metadata = { title: NAV_ITEMS.gallery.label };

export default function GalleryPage() {
  return (
    <div className={styles.page} data-theme="light">
      <BodyTheme theme="light" />
      <style>{`html,body{overflow:hidden;}`}</style>
      <Header active="gallery" flexNone />
      <GalleryWorld
        cards={GALLERY.cards}
        autoDrift={GALLERY.motion.autoDrift}
        driftSpeed={GALLERY.motion.driftSpeed}
        placeholder={GALLERY.placeholder}
        hint={GALLERY.hint}
      />
    </div>
  );
}
