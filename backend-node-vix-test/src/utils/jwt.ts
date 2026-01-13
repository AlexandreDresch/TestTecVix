import jwt from "jsonwebtoken";
import { AppError } from "../errors/AppError";
import { ERROR_MESSAGE } from "../constants/erroMessages";
import { STATUS_CODE } from "../constants/statusCode";

const secret = process.env.JWT_SECRET as string;

interface IPayload {
  idUser: string;
  email: string;
  role: string;
  idBrandMaster?: number;
}

export const genToken = (payload: IPayload): string => {
  if (!secret) {
    throw new Error("JWT_SECRET não configurado");
  }

  return jwt.sign(payload, secret, {
    expiresIn: "24h",
  });
};

export const verifyToken = (token: string): IPayload => {
  try {
    if (!secret) {
      throw new Error("JWT_SECRET não configurado");
    }

    const decoded = jwt.verify(token, secret) as IPayload;
    return decoded;
  } catch (error: Error | unknown) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(ERROR_MESSAGE.INVALID_CODE, STATUS_CODE.UNAUTHORIZED);
    }

    if (error instanceof jwt.JsonWebTokenError) {
      throw new AppError(ERROR_MESSAGE.INVALID_TOKEN, STATUS_CODE.UNAUTHORIZED);
    }

    throw new AppError(ERROR_MESSAGE.UNAUTHORIZED, STATUS_CODE.UNAUTHORIZED);
  }
};
