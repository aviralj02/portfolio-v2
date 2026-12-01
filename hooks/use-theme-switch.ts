"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

import { toggleThemeWithTransition } from "@/lib/utils";

const subscribe = () => () => {};

export function useThemeSwitch() {
  const { setTheme, resolvedTheme } = useTheme();

  /* The server can't know the theme, so the first client render has to match
     its markup. `resolvedTheme` is already set by then, which is why it can't
     stand in for "mounted" on its own. */
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const mounted = hydrated && resolvedTheme !== undefined;
  const dark = mounted && resolvedTheme === "dark";
  const toggle = toggleThemeWithTransition(() =>
    setTheme(dark ? "light" : "dark"),
  );

  return { dark, mounted, toggle };
}
