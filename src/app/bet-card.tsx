"use client";

import { useState } from "react";
import styles from "./page.module.css";

type BetCardProps = {
  title: string;
  icon: string;
  description: string;
  yourWin: string;
  myWin: string;
};

export default function BetCard({ title, icon, description, yourWin, myWin }: BetCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <button
      type="button"
      className={`${styles.itemCard} ${styles.betButton}`}
      aria-expanded={isOpen}
      onClick={() => setIsOpen((open) => !open)}
    >
      <span className={styles.betContent}>
        {isOpen ? (
          <>
            <span>{title}</span>
            <span className={styles.betDetail}>
              {description}
            </span>
            <span className={styles.betDetail}>
              <strong>Ha nyersz:</strong> {yourWin}
            </span>
            <span className={styles.betDetail}>
              <strong>Ha nyerek:</strong> {myWin}
            </span>
          </>
        ) : (
          <>
            <span className={styles.itemIcon} aria-hidden="true">{icon}</span>
            <span>{title}</span>
          </>
        )}
      </span>
      <span className={styles.flipIcon} aria-hidden="true">↻</span>
      <span className={styles.screenReaderOnly}>
        {isOpen ? "Visszafordítás" : "Megfordítás"}
      </span>
    </button>
  );
}
