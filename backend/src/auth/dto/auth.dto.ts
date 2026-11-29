import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @IsNotEmpty() @MaxLength(100)
  name: string;

  @IsEmail()
  email: string;

  @IsString() @MinLength(8, { message: 'Нууц үг 8-аас доошгүй тэмдэгттэй байх ёстой' })
  password: string;

  @IsString()
  confirmPassword: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString() @IsNotEmpty()
  password: string;
}
