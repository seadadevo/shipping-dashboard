// Role translation
export const getRoleLabel = (role: string) => {
  switch (role) {
    case "admin":
      return "مدير";
    case "merchant":
      return "تاجر";
    case "courier":
      return "مندوب توصيل";
    case "employee":
      return "موظف";
    default:
      return role;
  }
};

// Badge style
export const getRoleBadgeVariant = (role: string) => {
  switch (role) {
    case "admin":
      return "destructive";
    case "merchant":
      return "secondary";
    case "courier":
      return "default";
    case "employee":
      return "outline";
    default:
      return "outline";
  }
};
