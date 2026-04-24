import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('postulaciones') // Este será el nombre de la tabla en tu base de datos
export class Postulacion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column()
  tel: string;

  @Column()
  estado: string;

  @Column()
  municipio: string;

  @Column()
  parroquia: string;

  @Column()
  cargo: string;

  @Column()
  cvPath: string; // Aquí guardaremos el nombre del archivo PDF
}