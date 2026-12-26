"use client";

import { useState } from "react";
import styles from "./page.module.css";

const gifts = [
  {
    title: "Karácsonyi ajándék",
    description: "a te estéd, mindenben, ahogy szeretnéd.",
  },
  {
    title: "Születésnapi ajándék",
    description: "megkötözlek, és egy órán keresztül úgy kényeztetlek, ahogy csak szeretném...",
  },
];

export default function GiftCards() {
  const [opened, setOpened] = useState<string[]>([]);

  function toggleGift(gift: string) {
    setOpened((current) =>
      current.includes(gift)
        ? current.filter((item) => item !== gift)
        : [...current, gift],
    );
  }

  return (
    <div className={styles.gifts} aria-label="Ajándékötletek">
      {gifts.map((gift) => {
        const isOpen = opened.includes(gift.title);

        return (
          <button
            key={gift.title}
            type="button"
            className={`${styles.gift} ${isOpen ? styles.giftOpen : ""}`}
            onClick={() => toggleGift(gift.title)}
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <>
                <span className={styles.giftRevealIcon} aria-hidden="true">✦</span>
                <span className={styles.giftTitle}>{gift.title}</span>
                <span className={styles.giftDetail}>{gift.description}</span>
                <span className={styles.giftHint}>Kattints a bezáráshoz</span>
              </>
            ) : (
              <>
                <span className={styles.giftBow} aria-hidden="true">🎀</span>
                <span className={styles.giftTitle}>{gift.title}</span>
                <span className={styles.giftHint}>Kattints, és bontsd ki!</span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
