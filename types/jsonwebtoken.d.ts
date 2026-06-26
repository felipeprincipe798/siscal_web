declare module "jsonwebtoken" {
  const jwt: {
    sign(payload: string | object | Buffer, secretOrPrivateKey: string, options?: { expiresIn?: string | number }): string;
    verify(token: string, secretOrKey: string): string | { [key: string]: any };
  };
  export default jwt;
  export interface JwtPayload {
    [key: string]: any;
  }
}
