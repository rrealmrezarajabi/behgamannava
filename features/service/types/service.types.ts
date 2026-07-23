import type { Service } from "@/app/generated/prisma/client";
import type { ActionResult } from "@/shared/types/action-result";
import type {
  DeleteServiceFormValues,
  ServiceFormValues,
  UpdateServiceFormValues,
} from "../schemas/service.schema";

export type CreateServiceInput = ServiceFormValues;

export type DeleteServiceInput = DeleteServiceFormValues;

export type UpdateServiceInput = UpdateServiceFormValues;

export type ServiceDTO = Pick<
  Service,
  "id" | "title" | "slug" | "description" | "imageKey"
>;

export type CreateServiceFormProps = {
  onCreated?: (service: ServiceDTO) => void;
};

export type ServiceCreateDialogProps = Record<string, never>;

export type ServiceTableRow = ServiceDTO &
  Pick<Service, "createdAt"> & {
    imageUrl: string;
  };

export type ServiceTableProps = {
  services: ServiceTableRow[];
};

export type DeleteServiceActionData = DeleteServiceInput;

export type UpdateServiceActionData = ServiceDTO;

export type ServiceActionResult = ActionResult<ServiceDTO>;

export type DeleteServiceActionResult = ActionResult<DeleteServiceActionData>;

export type UpdateServiceActionResult = ActionResult<UpdateServiceActionData>;

export type DeleteServiceButtonProps = {
  id: string;
  title: string;
};

export type UpdateServiceFormProps = {
  service: ServiceTableRow;
  onUpdated?: (service: ServiceDTO) => void;
};

export type UpdateServiceDialogProps = {
  service: ServiceTableRow;
};

export type ImageUploadValue = {
  imageKey: string;
  previewUrl: string;
};

export type ImageUploadProps = {
  value?: ImageUploadValue | null;
  disabled?: boolean;
  error?: string;
  onChange: (value: ImageUploadValue | null) => void;
};

export type ServiceUploadData = Pick<ServiceDTO, "imageKey">;

export type UploadResponse = ActionResult<ServiceUploadData>;
