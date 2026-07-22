import type { Category } from "@/app/generated/prisma/client";
import type { ActionResult } from "@/shared/types/action-result";
import type {
  CategoryFormValues,
  DeleteCategoryFormValues,
  UpdateCategoryFormValues,
} from "../schemas/category.schema";

export type CategorySummary = Pick<Category, "id" | "name" | "slug">;

export type CategoryActionData = CategorySummary;

export type DeleteCategoryActionData = DeleteCategoryInput;

export type UpdateCategoryActionData = CategoryActionData;

export type CreateCategoryActionResult = ActionResult<CategoryActionData>;

export type DeleteCategoryActionResult = ActionResult<DeleteCategoryActionData>;

export type UpdateCategoryActionResult = ActionResult<UpdateCategoryActionData>;

export type CreateCategoryInput = CategoryFormValues;

export type DeleteCategoryInput = DeleteCategoryFormValues;

export type UpdateCategoryInput = UpdateCategoryFormValues;

export type CategoryTableRow = CategorySummary &
  Pick<Category, "createdAt"> & {
    _count: {
      products: number;
    };
  };

export type CategoryTableProps = {
  categories: CategoryTableRow[];
};

export type CreateCategoryFormProps = {
  onCreated?: (category: CategorySummary) => void;
};

export type UpdateCategoryFormProps = {
  category: CategorySummary;
  onUpdated?: (category: CategorySummary) => void;
};

export type UpdateCategoryDialogProps = {
  category: CategorySummary;
};

export type DeleteCategoryButtonProps = {
  id: string;
  name: string;
};
