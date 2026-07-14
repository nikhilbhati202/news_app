import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorDetail {
  field?: string;
  issue: string;
}

interface StandardErrorBody {
  code: string;
  message: string;
  timestamp: string;
  details?: ErrorDetail[];
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { status, body } = this.resolve(exception);

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.url} -> ${status}: ${body.message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} -> ${status}: ${body.message}`,
      );
    }

    response.status(status).json({ success: false, error: body });
  }

  private resolve(exception: unknown): {
    status: HttpStatus;
    body: StandardErrorBody;
  } {
    if (exception instanceof HttpException) {
      const status: HttpStatus = exception.getStatus();
      const payload = exception.getResponse();

      if (typeof payload === 'object' && payload !== null) {
        const asRecord = payload as Record<string, unknown>;
        const message = Array.isArray(asRecord.message)
          ? 'The provided resource structural payload contains invalid entries.'
          : ((asRecord.message as string) ?? exception.message);

        const details = Array.isArray(asRecord.message)
          ? (asRecord.message as string[]).map((issue) => ({ issue }))
          : undefined;

        return {
          status,
          body: {
            code: this.codeForStatus(status),
            message,
            timestamp: new Date().toISOString(),
            details,
          },
        };
      }

      return {
        status,
        body: {
          code: this.codeForStatus(status),
          message: exception.message,
          timestamp: new Date().toISOString(),
        },
      };
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      body: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred. Please try again later.',
        timestamp: new Date().toISOString(),
      },
    };
  }

  private codeForStatus(status: HttpStatus): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'VALIDATION_FAILED';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.PAYLOAD_TOO_LARGE:
        return 'PAYLOAD_TOO_LARGE';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'TOO_MANY_REQUESTS';
      default:
        return status >= HttpStatus.INTERNAL_SERVER_ERROR
          ? 'INTERNAL_SERVER_ERROR'
          : 'REQUEST_FAILED';
    }
  }
}
