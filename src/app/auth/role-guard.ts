import { inject } from "@angular/core";
import { CanMatchFn } from "@angular/router"; 
import { Auth,Role } from "../auth";

/** Route matches only for users with the given role. Others fall through to the next route (here: `**`). */
export function roleGuard(role: Role): CanMatchFn {
  return () => inject(Auth).role() === role;
}