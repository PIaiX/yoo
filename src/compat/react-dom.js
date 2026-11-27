/**
 * Next.js 14 подставляет в клиентский бандл `next/dist/compiled/react-dom`
 * (сборку React 19), где `findDOMNode` удалён. Из-за этого падали старые
 * библиотеки: `react-input-mask` (маски телефона) и `react-bootstrap`
 * (Overlay/OverlayTrigger) — «o.findDOMNode is not a function».
 *
 * Возвращаем безопасную реализацию: для DOM-узла отдаём его самого,
 * для остального — null (вызывающий код проверяет результат), вместо
 * исключения, которое роняло всю страницу.
 */
const ReactDOM = require("react-dom");

if (typeof ReactDOM.findDOMNode !== "function") {
  ReactDOM.findDOMNode = function findDOMNode(componentOrElement) {
    if (!componentOrElement) return null;

    if (
      typeof Element !== "undefined" &&
      componentOrElement instanceof Element
    ) {
      return componentOrElement;
    }

    // class-компонент: пробуем найти первый DOM-узел через fiber
    const fiber =
      componentOrElement._reactInternals || componentOrElement._reactInternals$;
    if (fiber && fiber.stateNode) {
      if (fiber.stateNode instanceof Element) return fiber.stateNode;
      const hostParent = fiber.stateNode?.nodeType === 1 ? fiber.stateNode : null;
      if (hostParent) return hostParent;
    }

    return null;
  };
}

module.exports = ReactDOM;
