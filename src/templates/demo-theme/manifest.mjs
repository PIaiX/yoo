export default {
  id: "demo-theme",
  name: "Демо: только тема (без JS-компонентов)",
  version: "1.0.0",
  contractVersion: 1,
  extends: "default",
  status: "example",
  owner: "platform",
  styles: "styles.css",
  description:
    "Показывает нижнюю границу кастомизации: меняются только токены и CSS. Каркас, страницы и все виджеты берутся из default. Такой шаблон стоит 2 файла и не требует ни одного React-компонента.",
  theme: {
    themeType: "light",
    colorMain: "#6d4aff",
    colorBtn: "#6d4aff",
    colorText: "#171429",
    colorTextTitle: "#171429",
    colorTextSubtitle: "#5b5675",
    tokens: {
      "--demo-accent": "#6d4aff",
      "--demo-accent-soft": "#efecff",
      "--demo-radius": "20px",
    },
  },
};
