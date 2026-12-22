import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Index('mailEstudiante', ['mailEstudiante'], { unique: true })
@Entity('anexo_ia', { schema: 'tituladosv2' })
export class AnexoIa {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id: number;

  @Column({ type: 'varchar', length: 255 })
  mailEstudiante: string;

  @Column({ type: 'varchar', length: 255 })
  nombreArchivo: string;

  @Column({ type: 'varchar', length: 255 })
  rutaArchivo: string;
}
