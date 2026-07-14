import { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { UsersRepository } from '../../users/users.repository';
export declare class JwtAuthGuard implements CanActivate {
    private readonly reflector;
    private readonly jwtService;
    private readonly config;
    private readonly usersRepository;
    constructor(reflector: Reflector, jwtService: JwtService, config: ConfigService, usersRepository: UsersRepository);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
