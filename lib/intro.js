// Tiny coordination primitive: page-level reveal animations wait until the
// initial brand intro has finished so the sequence plays in order.

let resolved = false;
let resolver;
const promise = new Promise((r) => (resolver = r));

export function markIntroDone() {
  if (resolved) return;
  resolved = true;
  resolver();
}

export function whenIntroDone() {
  return promise;
}

export function isIntroDone() {
  return resolved;
}
