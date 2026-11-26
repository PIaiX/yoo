/**
 * JSON-LD (schema.org) — серверный компонент: разметка попадает в HTML сразу,
 * без клиентского JS.
 */
const JsonLd = ({ data }) => {
  if (!data) return null;
  const items = Array.isArray(data) ? data.filter(Boolean) : [data];
  if (items.length === 0) return null;

  return (
    <>
      {items.map((item, index) => (
        <script
          key={index}
          type="application/ld+json"
          // JSON.stringify экранирует кавычки; < и > вырезаем от XSS через </script>
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(item)
              .replace(/</g, "\\u003c")
              .replace(/>/g, "\\u003e")
              .replace(/&/g, "\\u0026"),
          }}
        />
      ))}
    </>
  );
};

export default JsonLd;
