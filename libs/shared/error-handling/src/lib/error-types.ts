// error-types.ts
import { HttpErrorResponse } from '@angular/common/http';

export function isHttpError(e: unknown): e is HttpErrorResponse {
  return e instanceof HttpErrorResponse;
}

export function isError(e: unknown): e is Error {
  return e instanceof Error;
}
