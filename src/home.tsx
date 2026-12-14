import { routerHook } from "@decky/api";
import { afterPatch } from "@decky/ui";
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { isFamilyOnly } from "./family";

const HOME = "/library/home";
type Element = ReactElement<Record<string, unknown>>;
type Render = (...args: unknown[]) => ReactNode;
type PatchTarget = Partial<Record<"type" | "render", Render>>;

function isElement(node: unknown): node is Element {
  return isValidElement(node);
}

function findElement(node: unknown, matches: (element: Element) => boolean): Element | undefined {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, matches);
      if (found) return found;
    }
  } else if (isElement(node)) {
    return matches(node) ? node : findElement(node.props.children, matches);
  }
  return undefined;
}

export function installHomeFilter(isEnabled: () => boolean): () => void {
  let active = true;
  let loggedError = false;
  const patches: { unpatch(): void }[] = [];
  const patched = new WeakSet<object>();

  function report(error: unknown) {
    if (loggedError) return;
    loggedError = true;
    console.warn("[No Family Library] Home filter unavailable", error);
  }

  // Steam's Home route uses memo-wrapped components on current clients.
  function patchComponent(element: Element | undefined, transform: (tree: ReactNode) => ReactNode) {
    if (!element) return;
    let target = element as unknown as PatchTarget;
    while (target.type && typeof target.type === "object") {
      target = target.type;
    }
    const key = typeof target.render === "function" ? "render" : "type";
    if (patched.has(target) || typeof target[key] !== "function") return;
    const handle = afterPatch(target as Record<typeof key, Render>, key, (_args, tree) => {
      if (!active) return tree;
      try {
        return transform(tree);
      } catch (error) {
        report(error);
        return tree;
      }
    });
    patches.push(handle);
    patched.add(target);
  }

  function filterCarousel(node: ReactNode): ReactNode {
    if (!isEnabled()) return node;
    if (Array.isArray(node)) return node.map(filterCarousel);
    if (!isElement(node)) return node;

    const { props } = node;
    if (typeof props.onItemFocus === "function") {
      const key = Array.isArray(props.games) ? "games" : "apps";
      const entries = props[key];
      if (Array.isArray(entries)) {
        const visible = entries.filter((entry: unknown) => {
          const id = typeof entry === "object" && entry !== null
            ? (entry as { appid?: number; nAppID?: number }).appid ??
              (entry as { nAppID?: number }).nAppID
            : entry;
          const appId = typeof id === "string" && /^\d+$/.test(id) ? Number(id) : id;
          return typeof appId !== "number" || !Number.isSafeInteger(appId) ||
            appId <= 0 || !isFamilyOnly(appId, globalThis as Parameters<typeof isFamilyOnly>[1]);
        });
        if (visible.length === entries.length) return node;
        // The carousel expects an initial item to focus.
        return visible.length ? cloneElement(node, { [key]: visible }) : null;
      }
    }

    if (!("children" in props)) return node;
    const children = filterCarousel(props.children as ReactNode);
    return children === props.children ? node : cloneElement(node, { children });
  }

  const route = routerHook.addPatch(HOME, (props) => {
    try {
      if (!active) return props;
      patchComponent(findElement(props.children, () => true), (outer) => {
        patchComponent(findElement(outer, () => true), (inner) => {
          const recent = findElement(inner, ({ props }) =>
            "autoFocus" in props && "showBackground" in props
          );
          patchComponent(recent, filterCarousel);
          return inner;
        });
        return outer;
      });
    } catch (error) {
      report(error);
    }
    return props;
  });

  return () => {
    active = false;
    try {
      routerHook.removePatch(HOME, route);
    } finally {
      for (const patch of patches.reverse()) {
        try {
          patch.unpatch();
        } catch (error) {
          report(error);
        }
      }
    }
  };
}
