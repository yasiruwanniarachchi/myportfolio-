import Education from "@/models/Education";
import { createCollectionHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeEducation } from "@/lib/cmsSanitizers";

const handlers = createCollectionHandlers(Education, sanitizeEducation);
export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
