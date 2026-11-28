"use client";

import React from "react";

/**
 * Изоляция сбоев виджета: если один блок упал (битые данные бэкенда,
 * ошибка в кастомном компоненте), страница не белая — блок просто исчезает,
 * а в dev печатается предупреждение.
 */
export default class WidgetBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.warn(
        `[template] widget "${this.props.name}" упал:`,
        error?.message || error,
        info?.componentStack
      );
    }
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
