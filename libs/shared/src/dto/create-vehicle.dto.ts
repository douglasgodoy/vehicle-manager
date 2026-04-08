import { IsString, IsInt, Length, Min, Max, Matches } from 'class-validator';

export class CreateVehicleDto {
  @IsString()
  @Length(7, 7, { message: 'Placa must be exactly 7 characters' })
  @Matches(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/, {
    message: 'Placa must be in Mercosul format (e.g., ABC1D23)',
  })
  placa: string;

  @IsString()
  @Length(17, 17, { message: 'Chassi must be exactly 17 characters' })
  chassi: string;

  @IsString()
  @Length(11, 11, { message: 'Renavam must be exactly 11 characters' })
  @Matches(/^\d{11}$/, { message: 'Renavam must contain only digits' })
  renavam: string;

  @IsString()
  modelo: string;

  @IsString()
  marca: string;

  @IsInt()
  @Min(1886)
  @Max(new Date().getFullYear() + 1)
  ano: number;
}
