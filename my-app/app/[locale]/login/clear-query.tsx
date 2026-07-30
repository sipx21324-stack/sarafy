"use client";

import { useEffect } from "react";

export function ClearLoginQuery() {
  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);
  return null;
}
