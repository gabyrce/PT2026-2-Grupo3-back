import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { lojasdto } from './lojas.dto';

@Injectable()
export class LojasService {
  
  constructor(private prisma: PrismaService) {}

  async create(data: lojasdto) {
    const loja = await this.prisma.lojas.create({
      data,
      include: {
        categoria: true
      }
    });
    return loja;
  }

  async findAll() {
    return await this.prisma.lojas.findMany({
      include: {
        categoria: true,
        usuario: {
          select: {
            id: true,
            nome: true,
          }
        }
      }
    });
  }

  async findByUsuario(usuarioId: number) {
  return await this.prisma.lojas.findMany({
    where: {
      usuario_id: usuarioId
    },
    include: {
      categoria: true
      }
    });
  }

  async update(id: number, usuarioId: number, data: Partial<Omit<lojasdto, 'usuario_id'>>) {
    await this.requireOwner(id, usuarioId);
    const { nome, descricao, categoria_id } = data;
    return await this.prisma.lojas.update({
      where: { id },
      data: { nome, descricao, categoria_id },
      include: {
        categoria: true
      }
    });
  }

  async delete(id: number, usuarioId: number) {
    await this.requireOwner(id, usuarioId);
    return await this.prisma.lojas.delete({
      where: { id }
    });
  }

  private async requireOwner(id: number, usuarioId: number) {
    const loja = await this.prisma.lojas.findUnique({ where: { id } });
    if (!loja) throw new NotFoundException('Loja não encontrada.');
    if (loja.usuario_id !== usuarioId) {
      throw new ForbiddenException('Você não pode alterar a loja de outra pessoa.');
    }
    return loja;
  }

  async findOne(id: number) {
    const lojaexists = await this.prisma.lojas.findUnique({
      where: { id },
      include: {
        categoria: true,
        usuario: {
          select: {
            id: true,
            nome: true,
          }
        }
      }
    });

    if (!lojaexists) {
      throw new Error('Loja não encontrada');
    }
    return lojaexists;
  }
}
