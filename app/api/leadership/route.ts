import Leadership from "@/models/Leadership";
import { createCollectionHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeLeadership } from "@/lib/cmsSanitizers";

const handlers = createCollectionHandlers(Leadership, sanitizeLeadership);
export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
