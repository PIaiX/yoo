export default {
  id: "demo-override",
  name: "Демо: partial override (extends default)",
  version: "1.0.0",
  contractVersion: 1,
  extends: "default",
  status: "example",
  owner: "platform",
  styles: "styles.css",
  description:
    "Показывает средний уровень: шаблон наследует default-каркас и все виджеты, но переопределяет один блок (hello) своим компонентом. Остальные блоки остаются общими — копипасты нет.",
  theme: {
    colorMain: "#0f6b4f",
    colorBtn: "#0f6b4f",
    colorText: "#10241c",
    colorTextTitle: "#0b1c15",
  },
};
