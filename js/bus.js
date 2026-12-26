// A tiny line between the interface and the stage: "this was edited", "say something", "try a wink".
const f = {};
export const on = (k, fn) => { (f[k] ??= new Set()).add(fn); return () => f[k].delete(fn); };
export const act = (k, v) => f[k]?.forEach(fn => fn(v));
