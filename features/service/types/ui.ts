import type { ServiceDTO, ServiceTableRow } from "./dto";
export type {
  ImageUploadProps,
  ImageUploadValue,
} from "@/components/shared/image-upload";

export type CreateServiceFormProps = {
  onCreated?: (service: ServiceDTO) => void;
};

export type ServiceCreateDialogProps = Record<string, never>;

export type ServiceTableProps = {
  services: ServiceTableRow[];
};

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
