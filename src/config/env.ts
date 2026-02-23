import "dotenv/config"
import type { StringValue } from "ms"

type ENV = {
    PORT: number;
    LDAP_URL: string;
    LDAP_BASE_DN: string;
    LDAP_USERS_OU?: string;
    LDAP_BIND_USER: string;
    LDAP_BIND_PASSWORD: string;
    JWT_SECRET: string;
    JWT_EXPIRES_IN: StringValue;
}

function mustGet(key: string): string {
    const v = process.env[key]
    if(!v || !v.trim()) throw new Error(`Missing env var: ${key}`);
    return v
}

export const env: ENV = {
    PORT: Number(process.env.PORT || 3000),
    LDAP_URL: mustGet("LDAP_URL"),
    LDAP_BASE_DN: mustGet("LDAP_BASE_DN"),
    LDAP_USERS_OU: process.env.LDAP_USERS_OU,
    LDAP_BIND_USER: mustGet("LDAP_BIND_USER"),
    LDAP_BIND_PASSWORD: mustGet("LDAP_BIND_PASSWORD"),
    JWT_SECRET: mustGet("JWT_SECRET"),
    JWT_EXPIRES_IN: (process.env.JWT_EXPIRES_IN || "8h") as StringValue
}
