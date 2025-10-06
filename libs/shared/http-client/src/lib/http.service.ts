import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpParams,
  HttpContext,
  HttpHeaders,
  HttpEvent,
  HttpRequest,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { EnvironmentUrlService } from '@open-realtor/shared/environments';

@Injectable({ providedIn: 'root' })
export class HttpService {
  constructor(
    private httpClient: HttpClient,
    private environmentUrlService: EnvironmentUrlService
  ) {}

  get<T>(url: string, model?: any, httpContext?: HttpContext): Observable<T> {
    if (model) {
      for (const key in model) {
        if (
          model[key] == null ||
          model[key] === '' ||
          model[key] === undefined
        ) {
          delete model[key];
        }
      }
    }
    const params = new HttpParams({ fromObject: { ...model } });
    return this.httpClient.get<T>(
      this.environmentUrlService.getEnvironmentURL(url),
      {
        params,
        context: httpContext,
      }
    );
  }

  post<T, D>(url: string, data?: D, httpContext?: HttpContext): Observable<T> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.httpClient.post<T>(
      this.environmentUrlService.getEnvironmentURL(url),
      JSON.stringify(data ?? {}),
      {
        headers,
        context: httpContext,
      }
    );
  }

postWithProggress<TResponse, TBody>(
  url: string,
  data?: TBody,
  httpContext?: HttpContext,
  reportProgress = false
): Observable<HttpEvent<TResponse>> {
  const fullUrl = this.environmentUrlService.getEnvironmentURL(url);

  return this.httpClient.request<TResponse>('POST', fullUrl, {
    body: (data ?? {}) as TBody,                  
    context: httpContext,
    reportProgress,
    observe: 'events',                            
  });
}

  put<T, D>(url: string, data: D, httpContext?: HttpContext): Observable<T> {
    return this.httpClient.put<T>(
      this.environmentUrlService.getEnvironmentURL(url),
      JSON.stringify(data),
      {
        context: httpContext,
      }
    );
  }

  patch<T, D>(url: string, data: D, httpContext?: HttpContext): Observable<T> {
    return this.httpClient.patch<T>(
      this.environmentUrlService.getEnvironmentURL(url),
      JSON.stringify(data),
      {
        context: httpContext,
      }
    );
  }

  delete<T, D>(
    url: string,
    data?: D,
    httpContext?: HttpContext
  ): Observable<T> {
    return this.httpClient.delete<T>(
      this.environmentUrlService.getEnvironmentURL(url),
      {
        body: JSON.stringify(data),
        context: httpContext,
      }
    );
  }
}
