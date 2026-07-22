export type CategorySummary = {
  id: string;
  name: string;
  slug: string;
};

export type CategoryActionData = CategorySummary;

export type DeleteCategoryActionData = {
  id: string;
};

export type UpdateCategoryActionData = CategoryActionData;

export type CreateCategoryInput = {
  name: string;
};

export type DeleteCategoryInput = {
  id: string;
};

export type UpdateCategoryInput = CreateCategoryInput & {
  id: string;
};

export type CategoryTableRow = CategorySummary & {
  createdAt: Date;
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
