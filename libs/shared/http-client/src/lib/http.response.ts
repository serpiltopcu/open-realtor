export interface CustomHttpResponse<T = any> {
  Result: T;
  Success: boolean;
  ResultText: string;
}

export interface CustomTotalCountHttpResponse<T = any> {
  Result: T;
  Success: boolean;
  ResultText: string;
  TotalCount:number;
}
