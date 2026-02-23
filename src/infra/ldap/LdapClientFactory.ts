import ldap, { Client } from "ldapjs";
import { env } from "../../config/env";

export class LdapClientFactory {
  public create(): Client {
    const client = ldap.createClient({
      url: env.LDAP_URL,
    });

    client.on("error", (err) => {
      console.error("LDAP client error:", err.message);
    });

    return client;
  }
}