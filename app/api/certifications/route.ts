import Certification from "@/models/Certification";
import { createCollectionHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeCertification } from "@/lib/cmsSanitizers";

const handlers = createCollectionHandlers(Certification, sanitizeCertification);
export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
