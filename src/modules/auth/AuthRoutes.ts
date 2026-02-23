import { Router } from "express";
import { AuthController } from "./AuthController";

export class AuthRoutes {
  public readonly router: Router;

  constructor(private readonly controller: AuthController) {
    this.router = Router();
    this.router.post("/login", controller.login);
  }
}