export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string, // this line actually mean => this.code = code
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message = "اطلاعات واردشده معتبر نیست") {
    super(message, "VALIDATION_ERROR");
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "اجازه دسترسی ندارید") {
    super(message, "UNAUTHORIZED");
  }
}

export class InvalidCredentialsError extends AppError {
  constructor(message = "نام کاربری یا رمز عبور اشتباه است") {
    super(message, "INVALID_CREDENTIALS");
  }
}

export class DuplicateSlugError extends AppError {
  constructor(message = "این نام  قبلاً استفاده شده است") {
    super(message, "DUPLICATE_SLUG");
  }
}

export class CategoryInUseError extends AppError {
  constructor(message = "این دسته‌بندی به محصولی مرتبط است و قابل حذف نیست") {
    super(message, "CATEGORY_IN_USE");
  }
}

export class StorageError extends AppError {
  constructor(message = "خطا در ذخیره‌سازی فایل") {
    super(message, "STORAGE_ERROR");
  }
}

export class ProductSlugAlreadyExistsError extends AppError {
  constructor(
    message = "این نامک (slug) قبلاً برای محصول دیگری استفاده شده است",
  ) {
    super(message, "PRODUCT_SLUG_EXISTS");
  }
}

export class NotFoundError extends AppError {
  constructor(entity: string) {
    super(`${entity} یافت نشد`, "NOT_FOUND");
  }
}

export class ServiceSlugAlreadyExistsError extends AppError {
  constructor(
    message = "این نامک (slug) قبلاً برای خدمت دیگری استفاده شده است",
  ) {
    super(message, "SERVICE_SLUG_EXISTS");
  }
}

export class RateLimitError extends AppError {
  constructor(
    message = "تعداد درخواست‌های شما بیش از حد مجاز است، کمی صبر کنید",
  ) {
    super(message, "RATE_LIMITED");
  }
}