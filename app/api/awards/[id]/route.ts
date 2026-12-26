import Award from "@/models/Award";
import { createItemHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeAward } from "@/lib/cmsSanitizers";

const handlers = createItemHandlers(Award, sanitizeAward);
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
