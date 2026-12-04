import {
  Controller, Get, Post,
  UploadedFile, UseInterceptors,
  Body, Res, Put, Param } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { diskStorage } from 'multer';
import { Express } from 'express';
import { join } from 'path';
import * as fs from 'fs';
import * as path from 'path';
import { ArchivosService } from './ficha_inscripcion.service';
import { Req } from '@nestjs/common';
import { Request } from 'express';
import { Fichas_inscripcion } from './entities/ficha_inscripcion.entity';

interface UploadRequest extends Request {
  body: {
    mail: string;
    tipo: string;
  };
  rep: number;
  nombreFinal: string;
}

@Controller('ficha')
export class ArchivosController {
constructor(private readonly archivosService: ArchivosService){}

  @Put(':id')
  actualizar(
    @Param('id') id: number,
    @Body() body: any
  ){
    return this.archivosService.actualizarUsuario(id, body); 
  }

  @Get('todas')
  findAll(){
    return this.archivosService.findAll();
  }

  @Post('ficha_inscripcion')
@UseInterceptors(
  FileInterceptor('file', {
    storage: diskStorage({
      destination: 'src/archivos/fichas_inscripcion',
      filename: async (
        req: UploadRequest,
        file: Express.Multer.File,
        cb: (error: Error | null, filename: string) => void
      ) => {

        const mail = req.body.mail || 'anon';
        const partMail = mail.replace(/[^a-zA-Z0-9]/g, '_');

        let fileName = `${partMail}-${file.originalname}`;

        req.rep = 0;
        req.nombreFinal = fileName;

        const carpeta = path.join(
          process.cwd(),
          'src/archivos/fichas_inscripcion'
        );

        const archivos = fs
        .readdirSync(carpeta)
        .filter(archivo => !archivo.startsWith('.'));

        for (let i = 0; i < archivos.length; i++) {

          const sin_punto = archivos[i].split(".")[0];

          if (
            fileName === archivos[i] ||
            (
              fileName.length > archivos[i].length &&
              fileName.includes(sin_punto)
            )
          ) {

            const nombre = archivos[i];

            const ruta = path.join(
              carpeta,
              nombre
            );

            await fs.promises.unlink(ruta);

            req.rep = 1;

            fileName = nombre;

            // IMPORTANTE
            req.nombreFinal = fileName;

            break;
          }
        }

        cb(null, fileName);
      },
    }),
  }),
)
async uploadFile(
  @UploadedFile() file: Express.Multer.File,
  @Body('mail') mail: string,
  @Req() req: any
) {
  console.log('========== UPLOAD ==========');
  console.log('MAIL:', mail);
  console.log('FILE:', file);
  console.log('req.rep:', req.rep);
  console.log('req.nombreFinal:', req.nombreFinal);

  if (req.rep === 1) {
    console.log('Borrando registro anterior...');
    await this.archivosService.borrarRegistro(req.nombreFinal);
  }

  console.log('Creando registro...');
  
  await this.archivosService.crearRegistro(
    mail,
    req.nombreFinal,
    file.path
  );

  console.log('Registro creado');

  return { ok: true };
}

  @Get('estudiante/:mail')
  async getArchivo(
    @Param('mail') mail: string,
    @Res() res: Response
  ) {
  
    const nombres: Fichas_inscripcion[] = await this.archivosService.findAll();
  
    const partMail = mail.replace(/[^a-zA-Z0-9]/g, '_');
    console.log('aa', partMail);
    let nombreFicha;
  
    for (let i = 0; i < nombres.length; i++) {
      if (nombres[i].nombreArchivo.split('-')[0] === partMail) {
        nombreFicha = nombres[i].nombreArchivo;
          break;
      }
    }
  
    if (!nombreFicha) {
      return res.status(404).send('No se encontró Ficha para este correo');
    }
  
    const fullPath = join(
      process.cwd(),
      'src',
      'archivos',
      'fichas_inscripcion',
      nombreFicha
    );
  
    if (!fs.existsSync(fullPath)) {
      return res.status(404).send('Archivo no encontrado en el servidor');
    }
  
    res.download(fullPath, nombreFicha);
  }

  @Get('molde/:path(*)')
    getMolde(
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
  
      res.download(fullPath, 'Ficha de Seminario de Titulo.docx');
    }
  
}
