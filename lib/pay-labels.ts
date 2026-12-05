import { reviewRoles } from './reviews';

export const roleName = (role: string) => reviewRoles.find((r) => r.value === role)?.label ?? role;
export const money = (n: number) => `$${n.toFixed(2)}`;
