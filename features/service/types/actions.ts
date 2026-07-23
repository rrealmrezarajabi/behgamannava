import type { ActionResult } from "@/shared/types/action-result";
import type { ServiceDTO } from "./dto";
import type { DeleteServiceInput } from "./inputs";

export type DeleteServiceActionData = DeleteServiceInput;

export type UpdateServiceActionData = ServiceDTO;

export type ServiceActionResult = ActionResult<ServiceDTO>;

export type DeleteServiceActionResult = ActionResult<DeleteServiceActionData>;

export type UpdateServiceActionResult = ActionResult<UpdateServiceActionData>;

export type ServiceUploadData = Pick<ServiceDTO, "imageKey">;

export type UploadResponse = ActionResult<ServiceUploadData>;
