# Error Handling Flow

This document explains the current error-handling pattern used for auth, and how the same shape should be used for future features.

## Goal

Server code should never send raw errors to the client.

Instead, every expected error is converted into a small, safe, serializable response:

```ts
type ActionResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      code: string;
      message: string;
      fieldErrors?: Record<string, string[]>;
    };
```

This gives Client Components one predictable shape to handle.

## Current Auth Flow

The login flow has four steps:

```text
Login form
  |
  v
loginAction(input)
  |
  +-- validate input with Zod
  |
  +-- call signIn("credentials")
  |
  +-- return success result
  |
  +-- catch errors and map them with toActionErrorResult
```

### 1. Validation Error

If the user submits invalid form data, `credentialsSchema.safeParse(input)` fails.

The action returns:

```ts
return {
  success: false,
  code: "VALIDATION_ERROR",
  message: "اطلاعات واردشده معتبر نیست",
  fieldErrors: parsed.error.flatten().fieldErrors,
};
```

Why:

- Zod knows exactly which fields are invalid.
- The client can put errors beside the correct inputs.
- No exception is needed for normal invalid form input.

Example client handling:

```ts
if (!result.success && result.fieldErrors?.username?.[0]) {
  form.setError("username", {
    message: result.fieldErrors.username[0],
  });
}
```

### 2. Invalid Credentials

If the form shape is valid but username/password is wrong, Auth.js throws an `AuthError` with type `CredentialsSignin`.

`toActionErrorResult` converts that into:

```ts
{
  success: false,
  code: "INVALID_CREDENTIALS",
  message: "نام کاربری یا رمز عبور اشتباه است",
}
```

Why:

- We do not reveal whether the username or password was wrong.
- The client gets a stable error code.
- The UI can show one safe message.

### 3. Expected Application Errors

For future features, use cases should throw `AppError` subclasses.

Example:

```ts
throw new ProductSlugAlreadyExistsError();
```

Then the Server Action catches it:

```ts
catch (error) {
  return toActionErrorResult(error);
}
```

`toActionErrorResult` sees that it is an `AppError` and returns:

```ts
{
  success: false,
  code: error.code,
  message: error.message,
}
```

Why:

- Use cases stay focused on business rules.
- Server Actions are the only place that converts errors into client responses.
- Client Components never receive real `Error` objects.

### 4. Unexpected Errors

Anything that is not an `AppError` or known `AuthError` is unexpected.

`toActionErrorResult` reports it:

```ts
reportUnexpectedError(error);
```

Then it returns a generic response:

```ts
{
  success: false,
  code: "UNKNOWN_ERROR",
  message: "خطای غیرمنتظره‌ای رخ داد",
}
```

Why:

- The real error can be logged or sent to Sentry later.
- The user does not see stack traces, database errors, tokens, or internal details.
- Production stays safer.

## Logout Flow

Logout is different from login.

Current logout action:

```ts
export async function logOutAction() {
  await signOut({
    redirectTo: "/login",
  });
}
```

The button uses it directly as a form action:

```tsx
<form action={logOutAction}>
  <SubmitButton />
</form>
```

Why logout does not return `ActionResult`:

- `signOut({ redirectTo })` performs the redirect itself.
- The form action does not read a returned value.
- Returning `{ success: true, data: { redirectTo } }` would not redirect unless client code manually used `router.push`.

So for this form-based logout, the redirect-based action is the cleanest option.

## Future Feature Pattern

For create/update/delete actions, use this sequence:

```text
Server Action
  |
  +-- check auth/session
  |
  +-- validate input with Zod
  |
  +-- call use case
  |
  +-- catch AppError
  |
  +-- report unexpected errors
  |
  +-- return ActionResult
```

Example:

```ts
"use server";

import { auth } from "@/shared/auth/auth";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import type { ActionResult } from "@/shared/types/action-result";
import { productSchema } from "../schemas/product.schema";
import { createProduct } from "../server/use-cases/create-product";

export async function createProductAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const session = await auth();

  if (!session?.user) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      message: "اجازه دسترسی ندارید",
    };
  }

  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "اطلاعات واردشده معتبر نیست",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await createProduct(parsed.data);

    return {
      success: true,
      data: {
        id: product.id,
      },
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}
```

The matching use case should throw typed errors:

```ts
import "server-only";

import { ProductSlugAlreadyExistsError } from "@/shared/errors";
import prisma from "@/shared/db/prisma";

export async function createProduct(input: CreateProductInput) {
  const duplicate = await prisma.product.findUnique({
    where: {
      slug: input.slug,
    },
    select: {
      id: true,
    },
  });

  if (duplicate) {
    throw new ProductSlugAlreadyExistsError();
  }

  return prisma.product.create({
    data: input,
  });
}
```

## When To Add New Error Classes

Add an `AppError` subclass when the error is expected and meaningful for the UI.

Good examples:

- `ProductSlugAlreadyExistsError`
- `ServiceSlugAlreadyExistsError`
- `CategoryInUseError`
- `NotFoundError`
- `StorageError`

Do not add a class for random programming mistakes, broken queries, or unknown infrastructure failures. Those should be reported and returned as `UNKNOWN_ERROR`.

## Is This Suitable For Future Features?

Yes. This structure is suitable for the next features because:

- It matches the architecture document's `ActionResult` contract.
- It separates business errors from UI response formatting.
- It keeps use cases independent from React, HTTP, and form libraries.
- It gives Client Components stable `code` values to branch on.
- It leaves one place, `reportUnexpectedError`, to later connect Sentry.

The main thing to add later is more `AppError` subclasses as the product, service, category, storage, and contact features are implemented.
