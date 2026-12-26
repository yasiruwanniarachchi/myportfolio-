import SkillCategory from "@/models/SkillCategory";
import { createItemHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeSkillCategory } from "@/lib/cmsSanitizers";

const handlers = createItemHandlers(SkillCategory, sanitizeSkillCategory);
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
