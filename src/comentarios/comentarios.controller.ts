import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { ComentariosService } from './comentarios.service';
import type { comentariosdto } from './comentarios.dto';
import { CurrentUser } from '../auth/decorators/currentUser.decorator';
import { UserPayload } from '../auth/types/UserPayload';

@Controller('comentarios')
export class ComentariosController {
  constructor(private readonly comentariosService: ComentariosService) {}

  @Post()
  create(
    @Body() data: Omit<comentariosdto, 'usuario_id'>,
    @CurrentUser() currentUser: UserPayload,
  ) {
    return this.comentariosService.create(data, currentUser.sub);
  }

  @Get()
  findAll() {
    return this.comentariosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.comentariosService.findOne(Number(id));
  }

  @Put(':id')
  update(
    @Param('id') id: number,
    @Body() data: comentariosdto,
    @Request() req: { user: { sub: number } },
  ) {
    return this.comentariosService.update(Number(id), req.user.sub, data);
  }

  @Delete(':id')
  delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() currentUser: UserPayload,
  ) {
    return this.comentariosService.delete(id, currentUser.sub);
  }
}
