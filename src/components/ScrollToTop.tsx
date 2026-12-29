import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

// Start every page at the top, including when its own menu link is tapped again.
const ScrollToTop = () => {
  const { key } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [key]);
  return null;
};

export default ScrollToTop;
