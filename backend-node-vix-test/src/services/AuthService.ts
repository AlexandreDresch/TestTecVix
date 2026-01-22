import bcrypt from 'bcryptjs';
import { prisma } from '../database/client';
import { genToken } from '../utils/jwt';
import { AppError } from '../errors/AppError';
import { ERROR_MESSAGE } from '../constants/erroMessages';
import { STATUS_CODE } from '../constants/statusCode';
import { 
  userCreatedSchema, 
  TUserCreated,
  
} from '../types/validations/User/createUser';
import {
userUpdatedSchema,
  TUserUpdated
} from '../types/validations/User/updateUser';

export class AuthService {
  constructor() {}

  async login(email: string, password: string) {
    if (!email || !password) {
      throw new AppError(
        ERROR_MESSAGE.EMAIL_PASSWORD_REQUIRED,
        STATUS_CODE.BAD_REQUEST
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        brandMaster: true
      }
    });

    if (!user) {
      throw new AppError(
        ERROR_MESSAGE.INVALID_CREDENTIALS,
        STATUS_CODE.UNAUTHORIZED
      );
    }

    if (!user.isActive) {
      throw new AppError(
        ERROR_MESSAGE.USER_INACTIVE,
        STATUS_CODE.UNAUTHORIZED
      );
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new AppError(
        ERROR_MESSAGE.INVALID_CREDENTIALS,
        STATUS_CODE.UNAUTHORIZED
      );
    }

    await prisma.user.update({
      where: { idUser: user.idUser },
      data: { lastLoginDate: new Date() }
    });

    const token = genToken({
      idUser: user.idUser,
      email: user.email,
      role: user.role,
      idBrandMaster: user.idBrandMaster || undefined
    });

    const { password: _, ...userWithoutPassword } = user;

    return {
      token,
      user: userWithoutPassword
    };
  }

  async register(userData: TUserCreated) {
    const validatedData = userCreatedSchema.parse(userData);

    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email }
    });

    if (existingUser) {
      throw new AppError(
        ERROR_MESSAGE.EMAIL_ALREADY_EXISTS,
        STATUS_CODE.BAD_REQUEST
      );
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    const user = await prisma.user.create({
      data: {
        ...validatedData,
        password: hashedPassword,
        role: validatedData.role || 'member',
        isActive: validatedData.isActive || true
      },
      include: {
        brandMaster: true
      }
    });

    const token = genToken({
      idUser: user.idUser,
      email: user.email,
      role: user.role,
      idBrandMaster: user.idBrandMaster || undefined
    });

    const { password: _, ...userWithoutPassword } = user;

    return {
      token,
      user: userWithoutPassword
    };
  }

  async getProfile(idUser: string) {
    const user = await prisma.user.findUnique({
      where: { idUser },
      select: {
        idUser: true,
        username: true,
        email: true,
        profileImgUrl: true,
        role: true,
        isActive: true,
        lastLoginDate: true,
        createdAt: true,
        updatedAt: true,
        brandMaster: true,
        idBrandMaster: true
      }
    });

    if (!user) {
      throw new AppError(
        ERROR_MESSAGE.USER_NOT_FOUND,
        STATUS_CODE.NOT_FOUND
      );
    }

    return user;
  }

  async updateProfile(idUser: string, updateData: TUserUpdated) {
    const validatedData = userUpdatedSchema.parse(updateData);

    if (validatedData.password) {
      throw new AppError(
        ERROR_MESSAGE.USE_CHANGE_PASSWORD,
        STATUS_CODE.BAD_REQUEST
      );
    }

    const user = await prisma.user.update({
      where: { idUser },
      data: {
        ...validatedData,
        updatedAt: new Date()
      },
      include: {
        brandMaster: true
      }
    });

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async changePassword(idUser: string, currentPassword: string, newPassword: string) {
    if (!currentPassword || !newPassword) {
      throw new AppError(
        ERROR_MESSAGE.PASSWORD_REQUIRED,
        STATUS_CODE.BAD_REQUEST
      );
    }

    if (newPassword.length < 8) {
      throw new AppError(
        ERROR_MESSAGE.PASSWORD_TOO_SHORT,
        STATUS_CODE.BAD_REQUEST
      );
    }

    const user = await prisma.user.findUnique({
      where: { idUser }
    });

    if (!user) {
      throw new AppError(
        ERROR_MESSAGE.USER_NOT_FOUND,
        STATUS_CODE.NOT_FOUND
      );
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      throw new AppError(
        ERROR_MESSAGE.INVALID_CURRENT_PASSWORD,
        STATUS_CODE.BAD_REQUEST
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { idUser },
      data: {
        password: hashedPassword,
        updatedAt: new Date()
      }
    });
  }
}