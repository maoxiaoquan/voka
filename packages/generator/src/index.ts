/**
 * @voka/generator —— 把 voka artifact 生成到各 AI 工具目录。
 */

export {
  generate,
  type GenerateOptions,
  type GenerateResult,
  type ManifestEntry,
  MANIFEST_PATH,
} from './generate.js';
export {
  uninstall,
  type UninstallOptions,
  type UninstallResult,
  assertSafeRelativePath,
} from './uninstall.js';
export {
  installHook,
  uninstallHook,
  buildHookScript,
  type HookInstallOptions,
  type HookInstallResult,
  HOOK_SCRIPT_REL,
  SETTINGS_REL,
} from './hooks.js';
