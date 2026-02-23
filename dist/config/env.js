"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
require("dotenv/config");
function mustGet(key) {
    const v = process.env[key];
    if (!v || !v.trim())
        throw new Error(`Missing env var: ${key}`);
    return v;
}
exports.env = {
    PORT: Number(process.env.PORT || 3000),
    LDAP_URL: mustGet("LDAP_URL"),
    LDAP_BASE_DN: mustGet("LDAP_BASE_DN"),
    LDAP_USERS_OU: process.env.LDAP_USERS_OU,
    LDAP_BIND_USER: mustGet("LDAP_BIND_USER"),
    LDAP_BIND_PASSWORD: mustGet("LDAP_BIND_PASSWORD"),
    JWT_SECRET: mustGet("JWT_SECRET"),
    JWT_EXPIRES_IN: (process.env.JWT_EXPIRES_IN || "8h")
};
