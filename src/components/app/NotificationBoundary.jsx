"use client";

import React from "react";

/**
 * react-notifications — старая библиотека, которая на монтировании дергает
 * ReactDOM.findDOMNode (в React 19 его нет). Шим react-dom частично
 * закрывает проблему, но при определённых порядках загрузки модулей
 * уведомление всё равно падает и роняет клик «в корзину».
 *
 * Граница изолирует эту библиотеку: уведомления отключаются, а корзина,
 * навигация и остальной интерфейс продолжают работать.
 */
export default class NotificationBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.warn(
        "[notifications] отключены из-за несовместимости библиотеки:",
        error?.message || error
      );
    }
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
