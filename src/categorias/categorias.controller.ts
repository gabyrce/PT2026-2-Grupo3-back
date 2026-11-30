import { Controller, Get, Post, Body, Param, Delete, Put, ParseIntPipe } from '@nestjs/common';
import { CategoriasService } from './categorias.service';
import { CategoriaDto } from './categoria.dto';
import { Public } from '../auth/decorators/isPublic.decorator';

@Controller('categorias')
export class CategoriasController {
  constructor(private readonly categoriasService: CategoriasService) {}

  @Post()
  create(@Body() data: CategoriaDto) {
    return this.categoriasService.create(data);
  }
  @Public()
  @Get()
  findAll() {
    return this.categoriasService.findAll();
  }
  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() data: CategoriaDto) {
    return this.categoriasService.update(id, data);
  }
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.delete(id);
  }
  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.findOne(id);
  }

}
