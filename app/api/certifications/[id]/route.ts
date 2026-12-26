import Certification from "@/models/Certification";
import { createItemHandlers } from "@/lib/cmsRouteFactory";
import { sanitizeCertification } from "@/lib/cmsSanitizers";

const handlers = createItemHandlers(Certification, sanitizeCertification);
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
