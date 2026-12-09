import jwt, {
  type JwtPayload,
  type Secret,
  type SignOptions,
} from "jsonwebtoken";
import config from "../config";

type ExpiresIn = NonNullable<SignOptions["expiresIn"]>;

export const generateTokenJWT = (payload: JwtPayload): string => {
  const secret = config.JWT_SECRET as Secret;
  const rawExpiresIn = config.JWT_EXPIRES_IN;

  const signOptions: SignOptions = {};
  if (rawExpiresIn) {
    signOptions.expiresIn = rawExpiresIn as ExpiresIn;
  }

  return jwt.sign(payload, secret, signOptions);
};

const verifyToken = (token: string): JwtPayload | string => {
  return jwt.verify(token, config.JWT_SECRET as Secret);
};

export const jwtHelpers = {
  generateTokenJWT,
  verifyToken,
};
