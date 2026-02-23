import express from "express";
import { errorHandler } from "./shared/middlewares/errorHandles";

import { LdapClientFactory } from "./infra/ldap/LdapClientFactory";
import { LdapGateway } from "./infra/ldap/LdapGateway";
import { AuthService } from "./modules/auth/AuthService";
import { AuthController } from "./modules/auth/AuthController";
import { AuthRoutes } from "./modules/auth/AuthRoutes";

export class App {
  public readonly express = express();

  constructor() {
    this.middlewares();
    this.routes();
    this.express.use(errorHandler);
  }

  private middlewares() {
    this.express.use(express.json());
  }

  private routes() {
    const ldapFactory = new LdapClientFactory();
    const ldapGateway = new LdapGateway(ldapFactory);

    const authService = new AuthService(ldapGateway);
    const authController = new AuthController(authService);
    const authRoutes = new AuthRoutes(authController);

    this.express.get("/health", (_req, res) => res.json({ status: "ok" }));
    this.express.use("/auth", authRoutes.router);
  }
}