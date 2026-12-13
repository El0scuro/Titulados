import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Index('mailProfesor', ['mailProfesor'], { unique: true })
@Entity('anexo_ia', { schema: 'tituladosv2' })
export class AnexoIa {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id: number;

  @Column({ type: 'varchar', length: 255 })
  mailProfesor: string;

  @Column({ type: 'varchar', length: 255 })
  nombreArchivo: string;

  @Column({ type: 'varchar', length: 255 })
  rutaArchivo: string;
}
