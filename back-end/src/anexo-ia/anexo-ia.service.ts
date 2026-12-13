import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import * as fs from "fs";
import * as path from "path";
import { AnexoIa } from "./entities/anexo-ia.entity";

export const CARPETA_ANEXOS_IA = path.join(
  process.cwd(),
  "src",
  "archivos",
  "anexos-ia",
);
const CARPETA_ANEXOS_IA_ANTERIOR = path.join(
  process.cwd(),
  "src",
  "archivos",
  "archivos_anexos_ia",
);

@Injectable()
export class AnexoIaService {
  constructor(
    @InjectRepository(AnexoIa)
    private readonly anexoRepository: Repository<AnexoIa>,
  ) {}

  async buscarPorCorreo(mailProfesor: string) {
    return this.anexoRepository.findOneBy({ mailProfesor });
  }

  async obtenerArchivoParaDescarga(mailProfesor: string) {
    const anexo = await this.buscarPorCorreo(mailProfesor);
    if (!anexo) {
      throw new NotFoundException("No hay un anexo de IA para este profesor");
    }

    const rutaArchivo = path.resolve(anexo.rutaArchivo);
    const carpetasPermitidas = [
      CARPETA_ANEXOS_IA,
      CARPETA_ANEXOS_IA_ANTERIOR,
    ].map((carpeta) => `${path.resolve(carpeta)}${path.sep}`);
    if (
      !carpetasPermitidas.some((carpeta) => rutaArchivo.startsWith(carpeta)) ||
      !fs.existsSync(rutaArchivo)
    ) {
      throw new NotFoundException("No se encontró el archivo del anexo de IA");
    }

    return { anexo, rutaArchivo };
  }

  async reemplazar(
    mailProfesor: string,
    nombreArchivo: string,
    rutaArchivo: string,
  ) {
    const anterior = await this.buscarPorCorreo(mailProfesor);
    const anexo = this.anexoRepository.create({
      ...(anterior ? { id: anterior.id } : {}),
      mailProfesor,
      nombreArchivo,
      rutaArchivo,
    });

    return {
      anterior,
      actual: await this.anexoRepository.save(anexo),
    };
  }
}
