"use client";

import { useEffect, useRef, useState } from "react";

export function useInView(options = { threshold: 0.2 }, once = true) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        if (once) io.disconnect();
      } else if (!once) setInView(false);
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [ref, inView];
}

/**
 * In view once at least `enter` of the element is visible; out of view only once it has
 * fully left the viewport. Used to replay animations every time something scrolls back
 * in, without the reset ever being visible.
 */
export function useReplayInView(enter = 0.15, rootMargin = "0px") {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) setInView(false);
        else if (entry.intersectionRatio >= enter) setInView(true);
      },
      { threshold: [0, enter], rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enter, rootMargin]);
  return [ref, inView];
}

export function useClickOutside(ref, handler, active = true) {
  useEffect(() => {
    if (!active) return;
    const on = (e) => {
      if (ref.current && !ref.current.contains(e.target)) handler(e);
    };
    document.addEventListener("pointerdown", on);
    return () => document.removeEventListener("pointerdown", on);
  }, [ref, handler, active]);
}

export function useMediaQuery(query) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatch(mq.matches);
    const on = (e) => setMatch(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

export function useDebounced(value, delay = 200) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export function useHotkey(combo, handler) {
  useEffect(() => {
    const on = (e) => {
      const k = e.key.toLowerCase();
      if (combo === "mod+k" && (e.metaKey || e.ctrlKey) && k === "k") {
        e.preventDefault();
        handler(e);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [combo, handler]);
}

/** Generic sort + filter + paginate for tables. */
export function useTable(rows, { pageSize = 10, initialSort = null } = {}) {
  const [sort, setSort] = useState(initialSort); // { key, dir }
  const [page, setPage] = useState(1);
  const sorted = (() => {
    if (!sort) return rows;
    const { key, dir } = sort;
    const m = dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const va = typeof key === "function" ? key(a) : a[key];
      const vb = typeof key === "function" ? key(b) : b[key];
      if (typeof va === "string") return va.localeCompare(vb) * m;
      return ((va ?? 0) - (vb ?? 0)) * m;
    });
  })();
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pages);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);
  const toggleSort = (key) =>
    setSort((s) => (s?.key === key ? (s.dir === "desc" ? { key, dir: "asc" } : null) : { key, dir: "desc" }));
  return { rows: pageRows, all: sorted, sort, setSort, toggleSort, page: safePage, setPage, pages, total: sorted.length };
}
