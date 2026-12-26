import Experience from "@/models/Experience";
import { createCollectionHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeExperience } from "@/lib/cmsSanitizers";

const handlers = createCollectionHandlers(Experience, sanitizeExperience);
export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
