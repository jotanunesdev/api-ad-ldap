"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.App = void 0;
const express_1 = __importDefault(require("express"));
const errorHandles_1 = require("./shared/middlewares/errorHandles");
const LdapClientFactory_1 = require("./infra/ldap/LdapClientFactory");
const LdapGateway_1 = require("./infra/ldap/LdapGateway");
const AuthService_1 = require("./modules/auth/AuthService");
const AuthController_1 = require("./modules/auth/AuthController");
const AuthRoutes_1 = require("./modules/auth/AuthRoutes");
class App {
    express = (0, express_1.default)();
    constructor() {
        this.middlewares();
        this.routes();
        this.express.use(errorHandles_1.errorHandler);
    }
    middlewares() {
        this.express.use(express_1.default.json());
    }
    routes() {
        const ldapFactory = new LdapClientFactory_1.LdapClientFactory();
        const ldapGateway = new LdapGateway_1.LdapGateway(ldapFactory);
        const authService = new AuthService_1.AuthService(ldapGateway);
        const authController = new AuthController_1.AuthController(authService);
        const authRoutes = new AuthRoutes_1.AuthRoutes(authController);
        this.express.get("/health", (_req, res) => res.json({ status: "ok" }));
        this.express.use("/auth", authRoutes.router);
    }
}
exports.App = App;
