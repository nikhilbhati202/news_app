import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class ProvisionReporterDto {
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string;
}
