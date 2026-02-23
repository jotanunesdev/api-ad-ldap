import { Client, SearchEntry, SearchOptions } from "ldapjs";
import { LdapClientFactory } from "./LdapClientFactory";
import { env } from "../../config/env";
import { LdapUser } from "./LdapTypes";

export class LdapGateway {
  constructor(private readonly factory: LdapClientFactory) {}

  private searchEntryToObject(searchEntry: SearchEntry): Record<string, unknown> {
    const entry: Record<string, unknown> = {};

    if (searchEntry.objectName) {
      entry.distinguishedName = searchEntry.objectName;
    }

    for (const attr of searchEntry.attributes) {
      const values = Array.isArray(attr.values) ? attr.values : [attr.values];
      entry[attr.type] = values.length <= 1 ? values[0] : values;
    }

    return entry;
  }

  private bind(client: Client, dnOrUser: string, password: string): Promise<void> {
    return new Promise((resolve, reject) => {
      client.bind(dnOrUser, password, (err) => (err ? reject(err) : resolve()));
    });
  }

  private unbind(client: Client): Promise<void> {
    return new Promise((resolve) => client.unbind(() => resolve()));
  }

  private searchOne(client: Client, baseDN: string, options: SearchOptions): Promise<any | null> {
    return new Promise((resolve, reject) => {
      client.search(baseDN, options, (err, res) => {
        if (err) return reject(err);

        let entry: any | null = null;

        res.on("searchEntry", (e) => {
          if (!entry) entry = this.searchEntryToObject(e);
        });

        res.on("error", (e) => reject(e));
        res.on("end", () => resolve(entry));
      });
    });
  }

  public escapeLdapFilter(value: string): string {
    return value
      .replace(/\\/g, "\\5c")
      .replace(/\*/g, "\\2a")
      .replace(/\(/g, "\\28")
      .replace(/\)/g, "\\29")
      .replace(/\0/g, "\\00");
  }

  public async authenticateBySamAccountName(username: string, password: string): Promise<LdapUser> {
    const client = this.factory.create();

    try {
      await this.bind(client, env.LDAP_BIND_USER, env.LDAP_BIND_PASSWORD);

      const base = env.LDAP_USERS_OU || env.LDAP_BASE_DN;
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

        const user: LdapUser = {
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
      } finally {
        await this.unbind(client2);
      }
    } finally {
      await this.unbind(client).catch(() => undefined);
    }
  }
}
