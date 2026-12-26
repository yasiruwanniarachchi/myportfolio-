import SkillCategory from "@/models/SkillCategory";
import { createCollectionHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeSkillCategory } from "@/lib/cmsSanitizers";

const handlers = createCollectionHandlers(SkillCategory, sanitizeSkillCategory);
export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
