import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { AppError } from "../../shared/errors/AppError";
import { LdapGateway } from "../../infra/ldap/LdapGateway";
import { LoginRequestDTO, LoginResponseDTO } from "./AuthTypes";

export class AuthService {
  constructor(private readonly ldap: LdapGateway) {}

  private normalizeGroups(memberOf?: string[] | string): string[] {
    if (!memberOf) return [];
    return Array.isArray(memberOf) ? memberOf : [memberOf];
  }

  public async login(dto: LoginRequestDTO): Promise<LoginResponseDTO> {
    const { username, password } = dto;

    if (!username?.trim() || !password) {
      throw new AppError("username e password são obrigatórios", 400);
    }

    try {
      const user = await this.ldap.authenticateBySamAccountName(username.trim(), password);

      const token = jwt.sign(
        { sub: user.sAMAccountName, name: user.displayName, email: user.mail },
        env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN }
      );

      return {
        token,
        user: {
          username: user.sAMAccountName,
          name: user.displayName,
          email: user.mail,
          department: user.department,
          title: user.title,
          company: user.company,
          groups: this.normalizeGroups(user.memberOf),
        },
      };
    } catch (e: any) {
      throw new AppError("Usuário ou senha inválidos", 401);
    }
  }
}