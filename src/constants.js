export const MODULE_ID = "cos-reloaded-puzzle";
export const SOCKET_CHANNEL = `module.${MODULE_ID}`;
export const SESSION_SETTING = "session";

export function modulePath(relativePath) {
  return `modules/${MODULE_ID}/${relativePath}`;
}

export function t(key, data) {
  if (data) {
    return game.i18n.format(key, data);
  }
  return game.i18n.localize(key);
}
