import { Response } from "express";
import { CustomRequest } from "../types/custom";
import { AuthService } from "../services/AuthService";
import { STATUS_CODE } from "../constants/statusCode";
import { user } from "@prisma/client";

export class AuthController {
  constructor() {}
  private authService = new AuthService();

  async login(req: CustomRequest<unknown>, res: Response) {
    const { email, password } = req.body;
    const result = await this.authService.login(email, password);
    
    return res.status(STATUS_CODE.OK).json({
      message: 'Login realizado com sucesso',
      ...result
    });
  }

  async register(req: CustomRequest<unknown>, res: Response) {
    const userData = req.body;
    const result = await this.authService.register(userData);
    
    return res.status(STATUS_CODE.CREATED).json({
      message: 'Usuário criado com sucesso',
      ...result
    });
  }

  async logout(_req: CustomRequest<unknown>, res: Response) {
    return res.status(STATUS_CODE.OK).json({ 
      message: 'Logout realizado com sucesso' 
    });
  }

  async getProfile(req: CustomRequest<unknown>, res: Response) {
    const user = req.user as user;
    const profile = await this.authService.getProfile(user.idUser);
    
    return res.status(STATUS_CODE.OK).json(profile);
  }

  async updateProfile(req: CustomRequest<unknown>, res: Response) {
    const user = req.user as user;
    const updateData = req.body;
    const result = await this.authService.updateProfile(user.idUser, updateData);
    
    return res.status(STATUS_CODE.OK).json({
      message: 'Perfil atualizado com sucesso',
      user: result
    });
  }

  async changePassword(req: CustomRequest<unknown>, res: Response) {
    const user = req.user as user;
    const { currentPassword, newPassword } = req.body;
    
    await this.authService.changePassword(
      user.idUser,
      currentPassword,
      newPassword
    );
    
    return res.status(STATUS_CODE.OK).json({
      message: 'Senha alterada com sucesso'
    });
  }
}