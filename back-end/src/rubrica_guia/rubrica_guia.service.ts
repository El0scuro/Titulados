import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rubrica_guia } from './entities/rubrica_guia.entity'; 

@Injectable()
export class ArchivosService {
  constructor(
    @InjectRepository(Rubrica_guia)
    private archivoRepo: Repository<Rubrica_guia>,
  ) {}

  // UPDATE
  async actualizarUsuario(id: number, data: Partial<Rubrica_guia>) {
    return this.archivoRepo.update(id, data);
  }

  // CREATE
  async crearRegistro(
    mailEst: string,
    nombreArc: string,
    ruta: string,) {
    try {
      const fechaRegi = new Date();
      const nuevo = this.archivoRepo.create({
        mailEstudiante: mailEst,
        nombreArchivo: nombreArc,
        rutaArchivo: ruta,
        fechaSubida: fechaRegi
      });
      return await this.archivoRepo.save(nuevo);
    } catch (error: unknown) {
      console.error('Error al registrar la rubrica guia en la base de datos:', error);
      throw error;
    }
  }

  // SELECT
  async obtenerUsuarios() {
    return this.archivoRepo.find();
  }
  async borrarRegistro(nombreArchivo: string){
    try {
      return await this.archivoRepo.delete({ nombreArchivo });
    } catch (error: unknown) {
      console.error('Error al reemplazar el registro anterior de la rubrica guia:', error);
      throw error;
    }
  }
  
  async findAll(){
    const guias = await this.archivoRepo.find();
    if(!guias){
      return null;
    }
    return guias;
  }
}
