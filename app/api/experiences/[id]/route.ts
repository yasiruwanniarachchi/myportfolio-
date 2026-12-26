import Experience from "@/models/Experience";
import { createItemHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeExperience } from "@/lib/cmsSanitizers";

const handlers = createItemHandlers(Experience, sanitizeExperience);
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
