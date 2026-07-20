export type ActionResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      code: string;
      message: string;
      fieldErrors?: Record<string, string[]>;
    };
