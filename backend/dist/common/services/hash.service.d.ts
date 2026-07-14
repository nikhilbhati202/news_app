export declare class HashService {
    hash(plain: string): Promise<string>;
    compare(plain: string, hashed: string): Promise<boolean>;
    generateOpaqueToken(): {
        token: string;
        tokenHash: string;
    };
    sha256(value: string): string;
}
