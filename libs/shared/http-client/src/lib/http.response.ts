export interface CustomHttpResponse<T = any> {
  Result: T;
  Success: boolean;
  ResultText: string;
  TotalCount?: number;
}
