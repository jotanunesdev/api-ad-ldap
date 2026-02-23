import { Request, Response } from "express";
import { AuthService } from "./AuthService";

export class AuthController {
  constructor(private readonly service: AuthService) {}

  public login = async (req: Request, res: Response) => {
    const result = await this.service.login(req.body);
    return res.json(result);
  };
}