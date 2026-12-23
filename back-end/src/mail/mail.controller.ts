import { Controller, Post, Body, ServiceUnavailableException} from '@nestjs/common';
import { MailService } from './mail.service';
import { CreateMailDto } from './dto/create.dto';

@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}
  
  @Post('enviar')
  async enviar(@Body() dto: CreateMailDto) {
    const resultado = await this.mailService.enviarCorreo(dto);
    if (!resultado.success) {
      throw new ServiceUnavailableException({
        message: 'No se pudo enviar el correo',
        details: resultado.error
          ? `${resultado.error.code ?? 'SMTP_ERROR'}${resultado.error.responseCode ? ` (${resultado.error.responseCode})` : ''}: ${resultado.error.response ?? resultado.error.message ?? 'Error desconocido'}`
          : 'Error desconocido al enviar el correo'
      });
    }
    
    return { ok: true };
  }

  @Post('enviar_adjunto')
  async enviarConAdjunto(@Body() dto: CreateMailDto) {
    const resultado = await this.mailService.enviarCorreoConAdjunto(dto);
    if (!resultado.success) {
      throw new ServiceUnavailableException('No se pudo enviar el correo');
    }
    
    return { ok: true };
  }
}
