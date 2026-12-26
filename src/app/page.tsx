import styles from "./page.module.css";
import GiftCards from "./gift-cards";
import BetCard from "./bet-card";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { logout } from "./login/actions";

export const dynamic = "force-dynamic";

const sections = [
  {
    id: "kedvencek",
    number: "01",
    title: "Kedvencek",
    icon: "♡",
    label: "Ami mosolyt csal az arcunkra",
    color: "favoritesBand",
  },
  {
    id: "tervek",
    number: "02",
    title: "Tervek",
    icon: "✳",
    label: "Még annyi minden vár ránk",
    color: "plansBand",
  },
  {
    id: "ajandekok",
    number: "03",
    title: "Ajándékok",
    icon: "✿",
    label: "Ötletek...",
    color: "giftsBand",
  },
  {
    id: "fogadasok",
    number: "04",
    title: "Fogadások",
    icon: "✦",
    label: "Na, fogadjunk?",
    color: "betsBand",
  },
] as const;

export default async function Home() {
  if (!(await isAuthenticated())) redirect("/login");

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <a className={styles.logo} href="#kezdo" aria-label="Kezdőlap">
          azta<span>!</span>
        </a>
        <nav className={styles.navigation} aria-label="Fő navigáció">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.title}
            </a>
          ))}
        </nav>
        <span className={styles.headerNote}>egy kis közös világ, csak nekünk <span aria-hidden="true">♥</span></span>
        <form action={logout}>
          <button className={styles.logout} type="submit">Kilépés</button>
        </form>
      </header>

      <main id="kezdo" className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span aria-hidden="true">✦</span> CSAK NEKÜNK, RÓLUNK</p>
            <h1 id="hero-title">Azta ... <span>kurva!</span></h1>
            <p className={styles.heroDescription}>
              Egy hely a barátságunknak
            </p>
          </div>
        </section>

        <section id="kozos-dolgok" className={styles.collection} aria-labelledby="collection-title">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>MINDEN, AMI MI VAGYUNK</p>
              <h2 id="collection-title">A közös kis világunk<span>.</span></h2>
            </div>
          </div>

          <div className={styles.sections}>
            {sections.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className={`${styles.sectionBand} ${styles[section.color]}`}
              >
                <div className={styles.bandInner}>
                  <div className={styles.sectionCopy}>
                    <span className={styles.cardNumber}>{section.number} / 04</span>
                    <h3>{section.title}</h3>
                    <p className={styles.cardLabel}>{section.label}</p>
                  </div>
                  {section.id === "kedvencek" ? (
                    <ul className={styles.itemCards} aria-label="Kedvencek">
                      {["Macskanyelv", "Tengeri sós étcsokoládé"].map((favorite) => (
                        <li key={favorite} className={styles.itemCard}>
                          <span className={styles.itemIcon} aria-hidden="true">🍫</span>
                          <span>{favorite}</span>
                        </li>
                      ))}
                      <li className={styles.itemCard}>
                        <span className={styles.itemIcon} aria-hidden="true">🍹</span>
                        <span>Charleston Follies</span>
                        <span className={styles.itemDetail}>Kis almalével, sok jéggel</span>
                      </li>
                    </ul>
                  ) : section.id === "ajandekok" ? (
                    <GiftCards gifts={[
                      {
                        title: "Karácsonyi ajándék",
                        description: "a te estéd, mindenben, ahogy szeretnéd.",
                      },
                      {
                        title: "Születésnapi ajándék",
                        description: "megkötözlek, és egy órán keresztül úgy kényeztetlek, ahogy csak szeretném...",
                      },
                    ]} />
                  ) : section.id === "fogadasok" ? (
                    <ul className={styles.itemCards} aria-label="Fogadások">
                      <li>
                        <BetCard
                          title="7 perces fogadás"
                          icon="⏱️"
                          description="Azt mondtad, 7 perc elég, lássuk milyen jó vagy?"
                          yourWin="koncert vagy buli, amit szeretnél"
                          myWin="20 perc kényeztetés neked"
                        />
                      </li>
                      <li>
                        <BetCard
                          title={'Nincs "csodafegyver" az első két találkozón fogadás'}
                          icon="🤝"
                          description="megigértem hogy megfosztalak a legfontosabb fegyveredtől és semmit nem kell lenyelned, max a beszólásokat..."
                          yourWin="blabla."
                          myWin="még nem tudom."
                        />
                      </li>
                    </ul>
                  ) : (
                    <span className={styles.cardIcon} aria-hidden="true">{section.icon}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>azta<span className={styles.footerHeart}>♥</span></span>
        <span>Egy kis hely kettőnknek.</span>
      </footer>
    </div>
  );
}
