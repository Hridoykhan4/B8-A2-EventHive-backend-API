import jwt, {
  type JwtPayload,
  type Secret,
  type SignOptions,
} from "jsonwebtoken";
import config from "../config";

export const generateTokenJWT = (payload: JwtPayload) => {
  const expiresIn = (config.JWT_EXPIRES_IN || "7d") as NonNullable<
    SignOptions["expiresIn"]
  >;

  return jwt.sign(payload, config.JWT_SECRET as Secret, {
    expiresIn,
  });
};

const verifyToken = (token: string) => {
  return jwt.verify(token, config.JWT_SECRET);
};

export const jwtHelpers = {
  generateTokenJWT,
  verifyToken,
};
