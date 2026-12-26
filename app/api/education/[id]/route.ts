import Education from "@/models/Education";
import { createItemHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeEducation } from "@/lib/cmsSanitizers";

const handlers = createItemHandlers(Education, sanitizeEducation);
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
