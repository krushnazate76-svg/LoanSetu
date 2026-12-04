declare module 'bcryptjs' {
  interface BcryptJs {
    hash(data: string, salt: string | number): Promise<string>;
    compare(data: string, encrypted: string): Promise<boolean>;
    hashSync(data: string, salt: string | number): string;
    compareSync(data: string, encrypted: string): boolean;
    genSalt(rounds?: number): Promise<string>;
    genSaltSync(rounds?: number): string;
  }
  const bcrypt: BcryptJs;
  export default bcrypt;
}
