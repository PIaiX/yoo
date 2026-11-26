import Link from "next/link";

/**
 * 404: App Router отдаёт этот файл с HTTP-статусом 404 автоматически.
 */
export const metadata = {
  title: "Страница не найдена",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main>
      <div className="container">
        <h1>404</h1>
        <h3>Страница не найдена</h3>
        <p className="mt-4">
          <Link className="btn-primary" href="/">
            Перейти на главную
          </Link>
        </p>
      </div>
    </main>
  );
}
