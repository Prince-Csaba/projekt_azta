import { login } from "./actions";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const message =
    error === "invalid" ? "Hibás jelszó." :
    error === "limited" ? "Túl sok próbálkozás. Próbáld újra később." :
    error === "unavailable" ? "A bejelentkezés jelenleg nem érhető el." :
    null;

  return (
    <main className={styles.page}>
      <form className={styles.form} action={login}>
        <h1>Bejelentkezés</h1>
        <label htmlFor="password">Jelszó</label>
        <input id="password" name="password" type="password" autoComplete="current-password" maxLength={512} required />
        {message && <p className={styles.error} role="alert">{message}</p>}
        <button type="submit">Belépés</button>
      </form>
    </main>
  );
}
