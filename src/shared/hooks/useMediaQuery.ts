import { useEffect, useState } from "react";

export function useMediaQuery(query: string) {
  function getMatches() {
    if (typeof window === "undefined") {
      return false;
    }

    return window.matchMedia(query).matches;
  }

  const [matches, setMatches] = useState(getMatches);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);

    function handleChange(event: MediaQueryListEvent) {
      setMatches(event.matches);
    }

    setMatches(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, [query]);

  return matches;
}