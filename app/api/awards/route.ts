import Award from "@/models/Award";
import { createCollectionHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeAward } from "@/lib/cmsSanitizers";

const handlers = createCollectionHandlers(Award, sanitizeAward);
export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
