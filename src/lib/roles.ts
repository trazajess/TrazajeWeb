export const APP_ROLES = ["admin", "editor", "customer"] as const;

export type AppRole = (typeof APP_ROLES)[number];

export function getPanelRouteByRole(role?: string | null) {
  switch (role) {
    case "admin":
      return "/admin";
    case "editor":
      return "/editor";
    case "customer":
      return "/customer";
    default:
      return "/auth/login";
  }
}
