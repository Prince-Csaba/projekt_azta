import styles from "./page.module.css";
import GiftCards from "./gift-cards";
import BetCard from "./bet-card";

const sections = [
  {
    id: "kedvencek",
    number: "01",
    title: "Kedvencek",
    description: "Az apróságok, amiket szeretsz.",
    icon: "♡",
    label: "Ami mosolyt csal az arcunkra",
    color: "pink",
  },
  {
    id: "tervek",
    number: "02",
    title: "Tervek",
    description: "Ötletek a következő közös kalandhoz.",
    icon: "✳",
    label: "Még annyi minden vár ránk",
    color: "yellow",
  },
  {
    id: "ajandekok",
    number: "03",
    title: "Ajándékok",
    description: "Figyelmességek, csak úgy vagy alkalomra.",
    icon: "✿",
    label: "Ötletek szívből",
    color: "purple",
  },
  {
    id: "fogadasok",
    number: "04",
    title: "Fogadások",
    description: "Nagy állítások és még nagyobb tétek.",
    icon: "✦",
    label: "Na, fogadjunk?",
    color: "blue",
  },
] as const;

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <a className={styles.logo} href="#kezdo" aria-label="Azta ... kurva! Kezdőlap">
          azta<span>!</span>
        </a>
        <nav className={styles.navigation} aria-label="Fő navigáció">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.title}
            </a>
          ))}
        </nav>
        <span className={styles.headerNote}>egy kis közös világ <span aria-hidden="true">♥</span></span>
      </header>

      <main id="kezdo" className={styles.main}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span aria-hidden="true">✦</span> CSAK NEKÜNK, RÓLUNK</p>
            <h1 id="hero-title">Azta ... <span>kurva!</span></h1>
            <p className={styles.heroDescription}>
              Egy hely a kedvenceinknek, a terveinknek és minden apróságnak,
              ami minket jelent.
            </p>
            <a className={styles.heroLink} href="#kozos-dolgok">
              Nézzünk körül <span aria-hidden="true">↘</span>
            </a>
          </div>
        </section>

        <section id="kozos-dolgok" className={styles.collection} aria-labelledby="collection-title">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>MINDEN, AMI MI VAGYUNK</p>
              <h2 id="collection-title">A közös kis világunk<span>.</span></h2>
            </div>
            <p>Négy kis sarok, tele lehetőséggel.</p>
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
                    <p className={styles.cardLabel}>{section.label}</p>
                    <h3>{section.title}</h3>
                    <p className={styles.cardDescription}>{section.description}</p>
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
                    <GiftCards />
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
