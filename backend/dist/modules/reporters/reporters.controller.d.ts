import type { Request } from 'express';
import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { ListReportersQueryDto } from './dto/list-reporters-query.dto';
import { ProvisionReporterDto } from './dto/provision-reporter.dto';
import { UpdateReporterStatusDto } from './dto/update-reporter-status.dto';
import { ReportersService } from './reporters.service';
export declare class ReportersController {
    private readonly reportersService;
    constructor(reportersService: ReportersService);
    provision(dto: ProvisionReporterDto, admin: AccessTokenPayload, req: Request): Promise<{
        reporter: import("./reporters.service").ReporterSummary;
        onboardingToken: string;
    }>;
    list(query: ListReportersQueryDto): Promise<import("../../common/interfaces/paginated-result.interface").PaginatedResult<import("./reporters.service").ReporterSummary>>;
    getById(id: string): Promise<import("./reporters.service").ReporterSummary>;
    updateStatus(id: string, dto: UpdateReporterStatusDto, admin: AccessTokenPayload, req: Request): Promise<import("./reporters.service").ReporterSummary>;
    remove(id: string, admin: AccessTokenPayload, req: Request): Promise<{
        message: string;
    }>;
}
