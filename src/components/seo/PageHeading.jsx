/**
 * h1, который нужен поисковикам, но отсутствует в дизайне страницы.
 * Текст берётся из конфига (options.seo.<page>.h1), иначе — вычисленный title.
 */
const PageHeading = ({ text, className = "visually-hidden" }) => {
  if (!text) return null;
  return <h1 className={className}>{text}</h1>;
};

export default PageHeading;
