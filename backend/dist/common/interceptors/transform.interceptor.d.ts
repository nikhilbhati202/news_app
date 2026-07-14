import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
export interface StandardResponse<T> {
    success: true;
    data: T;
}
export declare class TransformInterceptor<T> implements NestInterceptor<T, StandardResponse<T>> {
    intercept(context: ExecutionContext, next: CallHandler<T>): Observable<StandardResponse<T>>;
}
