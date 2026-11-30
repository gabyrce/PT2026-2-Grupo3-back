import { IsEmail, IsString, Length, Matches, MinLength } from 'class-validator';

export class ConfirmPasswordResetDto {
  @IsEmail()
  email: string;

  @IsString()
  @Matches(/^\d{6}$/)
  code: string;

  @IsString()
  @MinLength(8)
  @Length(8, 128)
  novaSenha: string;
}
