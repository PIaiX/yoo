import React, { memo } from "react";

/** Единый минимальный индикатор для экранов, которые ждут данные. */
const Loader = memo(({ mini = false, height = 150 }) => (
  <div
    className={"content-loading" + (mini ? " content-loading--mini" : "")}
    style={mini ? { minHeight: height ?? "auto" } : undefined}
    role="status"
    aria-label="Загрузка"
  >
    <span className="route-loading__spinner" />
  </div>
));

export default Loader;
