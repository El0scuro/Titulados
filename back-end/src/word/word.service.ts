// src/word/word.service.ts
import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';

@Injectable()
export class WordService {

  descargarActa(data: {
    nombre: string;
    notaGuia: string;
    notaInformante: string;
    fecha: string;
    tema_Tesis: string;
    profeGuia: string;
    profeInformante: string;
  }): Buffer {

    //Ruta a la plantilla
    const templatePath = path.join(
      process.cwd(),
      'src',
      'archivos',
      'actas',
      'plantilla.docx',
    );

    let content: string;
    if (fs.existsSync(templatePath)) {
      content = fs.readFileSync(templatePath, 'binary');
    } else {
      const xmlEscape = (value: string) =>
        value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&apos;');

      const zip = new PizZip();
      zip.file(
        '[Content_Types].xml',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
      );
      zip.file(
        '_rels/.rels',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
      );
      zip.folder('word')!.file(
        'document.xml',
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>ACTA</w:t></w:r></w:p><w:p><w:r><w:t>Estudiante: ${xmlEscape(data.nombre)}</w:t></w:r></w:p><w:p><w:r><w:t>Tesis: ${xmlEscape(data.tema_Tesis)}</w:t></w:r></w:p><w:p><w:r><w:t>Profesor guía: ${xmlEscape(data.profeGuia)}</w:t></w:r></w:p><w:p><w:r><w:t>Nota guía: ${xmlEscape(data.notaGuia)}</w:t></w:r></w:p><w:p><w:r><w:t>Profesor informante: ${xmlEscape(data.profeInformante)}</w:t></w:r></w:p><w:p><w:r><w:t>Nota informante: ${xmlEscape(data.notaInformante)}</w:t></w:r></w:p><w:p><w:r><w:t>Fecha: ${xmlEscape(data.fecha)}</w:t></w:r></w:p><w:sectPr/></w:body></w:document>`,
      );
      return zip.generate({
        type: 'nodebuffer',
        compression: 'DEFLATE',
      });
    }

    //Cargar zip
    const zip = new PizZip(content);

    //Crear documento
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      nullGetter: () => '',
    });

    //Inyectar datos
    doc.render(data);

    //Generar buffer
    return doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });
  }
}