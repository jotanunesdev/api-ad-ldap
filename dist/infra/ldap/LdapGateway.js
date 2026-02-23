"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LdapGateway = void 0;
const env_1 = require("../../config/env");
class LdapGateway {
    factory;
    constructor(factory) {
        this.factory = factory;
    }
    searchEntryToObject(searchEntry) {
        const entry = {};
        if (searchEntry.objectName) {
            entry.distinguishedName = searchEntry.objectName;
        }
        for (const attr of searchEntry.attributes) {
            const values = Array.isArray(attr.values) ? attr.values : [attr.values];
            entry[attr.type] = values.length <= 1 ? values[0] : values;
        }
        return entry;
    }
    bind(client, dnOrUser, password) {
        return new Promise((resolve, reject) => {
            client.bind(dnOrUser, password, (err) => (err ? reject(err) : resolve()));
        });
    }
    unbind(client) {
        return new Promise((resolve) => client.unbind(() => resolve()));
    }
    searchOne(client, baseDN, options) {
        return new Promise((resolve, reject) => {
            client.search(baseDN, options, (err, res) => {
                if (err)
                    return reject(err);
                let entry = null;
                res.on("searchEntry", (e) => {
                    if (!entry)
                        entry = this.searchEntryToObject(e);
                });
                res.on("error", (e) => reject(e));
                res.on("end", () => resolve(entry));
            });
        });
    }
    escapeLdapFilter(value) {
        return value
            .replace(/\\/g, "\\5c")
            .replace(/\*/g, "\\2a")
            .replace(/\(/g, "\\28")
            .replace(/\)/g, "\\29")
            .replace(/\0/g, "\\00");
    }
    async authenticateBySamAccountName(username, password) {
        const client = this.factory.create();
        try {
            await this.bind(client, env_1.env.LDAP_BIND_USER, env_1.env.LDAP_BIND_PASSWORD);
            const base = env_1.env.LDAP_USERS_OU || env_1.env.LDAP_BASE_DN;
            const filter = `(&(objectClass=user)(sAMAccountName=${this.escapeLdapFilter(username)}))`;
            const attributes = [
                "distinguishedName",
                "sAMAccountName",
                "userPrincipalName",
                "displayName",
                "mail",
                "department",
                "title",
                "company",
                "memberOf",
                "employeeID",
                "manager",
            ];
            const found = await this.searchOne(client, base, {
                scope: "sub",
                filter,
                attributes,
                sizeLimit: 1,
            });
            if (!found?.distinguishedName) {
                return Promise.reject(new Error("INVALID_CREDENTIALS"));
            }
            await this.unbind(client);
            const client2 = this.factory.create();
            try {
                await this.bind(client2, found.distinguishedName, password);
                const user = {
                    distinguishedName: found.distinguishedName,
                    sAMAccountName: found.sAMAccountName,
                    userPrincipalName: found.userPrincipalName,
                    displayName: found.displayName,
                    mail: found.mail,
                    department: found.department,
                    title: found.title,
                    company: found.company,
                    memberOf: found.memberOf,
                    employeeID: found.employeeID,
                    manager: found.manager,
                };
                return user;
            }
            finally {
                await this.unbind(client2);
            }
        }
        finally {
            await this.unbind(client).catch(() => undefined);
        }
    }
}
exports.LdapGateway = LdapGateway;
