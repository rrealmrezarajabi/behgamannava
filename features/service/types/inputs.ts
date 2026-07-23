import type {
  DeleteServiceFormValues,
  ServiceFormValues,
  UpdateServiceFormValues,
} from "../schemas/service.schema";

export type CreateServiceInput = ServiceFormValues;

export type DeleteServiceInput = DeleteServiceFormValues;

export type UpdateServiceInput = UpdateServiceFormValues;
