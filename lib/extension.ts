import { browser } from "#imports";

export function isExtension(): boolean {
  return Boolean(browser?.runtime?.id);
}
