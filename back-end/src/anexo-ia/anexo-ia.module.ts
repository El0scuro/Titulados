import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnexoIaController } from './anexo-ia.controller';
import { AnexoIa } from './entities/anexo-ia.entity';
import { AnexoIaService } from './anexo-ia.service';

@Module({
  imports: [TypeOrmModule.forFeature([AnexoIa])],
  controllers: [AnexoIaController],
  providers: [AnexoIaService],
})
export class AnexoIaModule {}
