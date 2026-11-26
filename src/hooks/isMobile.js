"use client";

import { useEffect, useState } from "react";

const useIsMobile = (width) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    function updateView() {
      if (typeof window === "undefined") return;
      setIsMobile(window.matchMedia(`(max-width: ${width})`).matches);
    }

    updateView();
    window.addEventListener("resize", updateView);
    return () => window.removeEventListener("resize", updateView);
  }, [width]);

  return isMobile;
};

export default useIsMobile;
