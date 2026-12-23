import {
  Controller, Get, Post,
  UploadedFile, UseInterceptors,
  Body, Res, Put, Param,
  BadRequestException,
  ServiceUnavailableException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { memoryStorage } from 'multer';
import { Express } from 'express';
import { join } from 'path';
import * as fs from 'fs';
import * as path from 'path';
import { ArchivosService } from './rubrica_guia.service';
import { Req } from '@nestjs/common';
import { Request } from 'express';

interface UploadRequest extends Request {
  body: {
    mail: string;
    tipo: string;
  };
  rep: number;
  nombreFinal: string;
}

interface UploadError {
  code?: string;
  errno?: number | string;
  syscall?: string;
  message?: string;
  name?: string;
}

@Controller('guia')
export class ArchivosController {
constructor(private readonly archivosService: ArchivosService){}

  @Get('todas')
  findAll(){
    return this.archivosService.findAll();
  }

  @Post('rubrica_guia')
@UseInterceptors(
  FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 },
  }),
)
async uploadFile(
  @UploadedFile() file: Express.Multer.File,
  @Body('mail') mail: string,
  @Req() req: any
) {
  if (!mail) {
    throw new BadRequestException({
      message: 'Falta el correo del estudiante',
      details: 'El campo mail es requerido'
    });
  }
  if (!file) {
    throw new BadRequestException({
      message: 'No se recibió ningún archivo',
      details: 'Adjunte la rúbrica guía antes de enviar la solicitud'
    });
  }
  if (file.size === 0) {
    throw new BadRequestException({
      message: 'El archivo está vacío',
      details: 'No se puede guardar una rúbrica guía sin contenido'
    });
  }

  const carpeta = path.join(
    process.cwd(),
    'src/archivos/archivos_guia'
  );
  const partMail = mail.replace(/[^a-zA-Z0-9]/g, '_');
  const nombreOriginalSeguro = path.basename(file.originalname);
  const nombreFinal = `${partMail}-${nombreOriginalSeguro}`;
  const rutaFinal = path.join(carpeta, nombreFinal);
  let archivoEscrito = false;

  try {
    fs.mkdirSync(carpeta, { recursive: true });
    fs.accessSync(carpeta, fs.constants.W_OK);

    const archivos = fs
      .readdirSync(carpeta)
      .filter(archivo => !archivo.startsWith('.'));

    let reemplazo = false;
    for (const archivo of archivos) {
      if (archivo === "Rmolde.docx") continue;
      if (archivo === nombreFinal) {
        fs.unlinkSync(path.join(carpeta, archivo));
        reemplazo = true;
        break;
      }
    }

    fs.writeFileSync(rutaFinal, file.buffer);
    archivoEscrito = true;

    if (reemplazo) {
      await this.archivosService.borrarRegistro(nombreFinal);
    }
    await this.archivosService.crearRegistro(mail, nombreFinal, rutaFinal);

    console.log("Rúbrica guía guardada:", {
      originalname: file.originalname,
      size: file.size,
      path: rutaFinal
    });

    return {
      ok: true,
      nombreArchivo: nombreFinal
    };
  } catch (error: unknown) {
    const uploadError = error as UploadError;
    console.error('Error al guardar la rúbrica guía:', uploadError);

    if (archivoEscrito && fs.existsSync(rutaFinal)) {
      try {
        fs.unlinkSync(rutaFinal);
      } catch (cleanupError) {
        console.error('No se pudo limpiar la rúbrica guía después del error:', cleanupError);
      }
    }

    throw new ServiceUnavailableException({
      message: 'No se pudo guardar la rúbrica guía',
      details: `${uploadError.code ?? uploadError.name ?? 'DB_OR_STORAGE_ERROR'}: ${uploadError.message ?? 'Error desconocido al guardar el archivo'}`
    });
  }
}
  
  @Get(':path(*)')
  getArchivo(
    @Param('path') filePath: string,
    @Res() res: Response) {
      
    const fullPath = join(
      process.cwd(),
      'src',
      'archivos',
      filePath
    );
    if (!fs.existsSync(fullPath)) {
      return res.status(404).send('Archivo no encontrado');
    }

    res.download(fullPath, 'Rubrica_guia.docx');
  }
  
}
