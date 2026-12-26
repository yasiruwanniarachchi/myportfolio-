import Leadership from "@/models/Leadership";
import { createItemHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeLeadership } from "@/lib/cmsSanitizers";

const handlers = createItemHandlers(Leadership, sanitizeLeadership);
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
