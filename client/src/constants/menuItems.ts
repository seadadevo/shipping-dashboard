// Kept as the single import point for menu data; the grouped navigation lives
// in navigation.ts so the sidebar can render sections.
export {
  navigationByRole,
  getMenuItemsByRole,
  getDefaultPageByRole,
  pageTitles,
  roleLabels,
} from "./navigation";
export type { NavGroup, UserRole } from "./navigation";
