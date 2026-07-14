declare enum Environment {
    Development = "development",
    Production = "production",
    Test = "test"
}
declare class EnvironmentVariables {
    NODE_ENV: Environment;
    PORT: number;
    DATABASE_URL: string;
    REDIS_URL: string;
    JWT_ACCESS_SECRET: string;
    JWT_REFRESH_SECRET: string;
    JWT_ACCESS_EXPIRY: string;
    JWT_REFRESH_EXPIRY: string;
    JWT_REFRESH_EXPIRY_REMEMBER_ME: string;
    CLOUDINARY_CLOUD_NAME: string;
    CLOUDINARY_API_KEY: string;
    CLOUDINARY_API_SECRET: string;
    CORS_ORIGIN: string;
    FRONTEND_INTERNAL_URL?: string;
    REVALIDATE_SECRET?: string;
}
export declare function validateEnv(config: Record<string, unknown>): EnvironmentVariables;
export {};
