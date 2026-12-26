"use client";

import { useState } from "react";
import styles from "./page.module.css";

export default function GiftCards() {
  const [opened, setOpened] = useState<number[]>([]);

  function toggleGift(gift: number) {
    setOpened((current) =>
      current.includes(gift)
        ? current.filter((item) => item !== gift)
        : [...current, gift],
    );
  }

  return (
    <div className={styles.gifts} aria-label="Ajándékötletek">
      {[1, 2].map((gift) => {
        const isOpen = opened.includes(gift);

        return (
          <button
            key={gift}
            type="button"
            className={`${styles.gift} ${isOpen ? styles.giftOpen : ""}`}
            onClick={() => toggleGift(gift)}
            aria-expanded={isOpen}
            aria-label={`${gift}. ajándék, ${isOpen ? "bezárás" : "kinyitás"}`}
          >
            {isOpen ? (
              <>
                <span className={styles.giftRevealIcon} aria-hidden="true">✦</span>
                <span className={styles.giftTitle}>Ide kerül egy ajándékötlet</span>
                <span className={styles.giftHint}>Kattints a bezáráshoz</span>
              </>
            ) : (
              <>
                <span className={styles.giftBow} aria-hidden="true">🎀</span>
                <span className={styles.giftTitle}>{gift}. meglepetés</span>
                <span className={styles.giftHint}>Kattints, és bontsd ki!</span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
