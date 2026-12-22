import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { randomUUID } from "crypto";
import { Express, Response } from "express";
import { diskStorage } from "multer";
import * as fs from "fs";
import * as path from "path";
import { AnexoIaService, CARPETA_ANEXOS_IA } from "./anexo-ia.service";

const CARPETA_ANEXOS_IA_ANTERIOR = path.join(
  process.cwd(),
  "src",
  "archivos",
  "archivos_anexos_ia",
);

@Controller("anexo-ia")
export class AnexoIaController {
  constructor(private readonly anexoIaService: AnexoIaService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor("file", {
      fileFilter: (_req, file, callback) => {
        const extension = path
          .extname(path.basename(file.originalname))
          .toLowerCase();
        if (![".pdf", ".doc", ".docx"].includes(extension)) {
          callback(
            new BadRequestException(
              "El Anexo de IA debe ser un archivo PDF o Word",
            ),
            false,
          );
          return;
        }

        callback(null, true);
      },
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          fs.mkdirSync(CARPETA_ANEXOS_IA, { recursive: true });
          callback(null, CARPETA_ANEXOS_IA);
        },
        filename: (req, file, callback) => {
          const mailEstudiante = req.body.mailEstudiante;
          if (typeof mailEstudiante !== "string" || !mailEstudiante.trim()) {
            callback(
              new BadRequestException("mailEstudiante es obligatorio"),
              "",
            );
            return;
          }

          const extension = path.extname(path.basename(file.originalname));
          callback(null, `${randomUUID()}${extension}`);
        },
      }),
    }),
  )
  async subirArchivo(
    @UploadedFile() file: Express.Multer.File,
    @Body("mailEstudiante") mailEstudiante: string,
  ) {
    if (!file) {
      throw new BadRequestException("Se debe adjuntar un archivo");
    }

    let resultado: Awaited<ReturnType<AnexoIaService["reemplazar"]>>;
    try {
      resultado = await this.anexoIaService.reemplazar(
        mailEstudiante,
        file.originalname,
        file.path,
      );
    } catch (error) {
      await this.eliminarArchivo(file.path);
      throw error;
    }

    if (resultado.anterior) {
      await this.eliminarArchivoAnterior(resultado.anterior.rutaArchivo);
    }

    return { ok: true, anexo: resultado.actual };
  }

  @Get(":mailEstudiante")
  async descargarArchivo(
    @Param("mailEstudiante") mailEstudiante: string,
    @Res() response: Response,
  ) {
    const { anexo, rutaArchivo } =
      await this.anexoIaService.obtenerArchivoParaDescarga(mailEstudiante);

    response.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
    return response.download(rutaArchivo, anexo.nombreArchivo);
  }

  private async eliminarArchivoAnterior(rutaArchivo: string) {
    const rutaAnterior = path.resolve(rutaArchivo);
    const carpetasPermitidas = [
      CARPETA_ANEXOS_IA,
      CARPETA_ANEXOS_IA_ANTERIOR,
    ].map((carpeta) => `${path.resolve(carpeta)}${path.sep}`);
    if (
      !carpetasPermitidas.some((carpeta) => rutaAnterior.startsWith(carpeta))
    ) {
      throw new Error(
        "La ruta del anexo anterior está fuera de la carpeta permitida",
      );
    }

    await this.eliminarArchivo(rutaAnterior);
  }

  private async eliminarArchivo(rutaArchivo: string) {
    await fs.promises
      .unlink(rutaArchivo)
      .catch((error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") {
          throw error;
        }
      });
  }
}
