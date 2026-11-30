import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { comentariosdto } from './comentarios.dto';

@Injectable()
export class ComentariosService {
  constructor(private prisma: PrismaService) {}

  async create(data: Omit<comentariosdto, 'usuario_id'>, usuarioId: number) {
    if (
      (data.avaliacao_loja_id == null && data.avaliacao_prod_id == null) ||
      (data.avaliacao_loja_id != null && data.avaliacao_prod_id != null)
    ) {
      throw new BadRequestException(
        'O comentário deve pertencer a uma avaliação de loja OU de produto.',
      );
    }

    const comentario = await this.prisma.comentarios.create({
      data: {
        avaliacao_loja_id: data.avaliacao_loja_id,
        avaliacao_prod_id: data.avaliacao_prod_id,
        conteudo: data.conteudo,
        usuario_id: usuarioId,
      },
      include: {
        usuario: true,
        avaliacaoLoja: true,
        avaliacaoProduto: true,
      },
    });
    return comentario;
  }

  async findAll() {
    return await this.prisma.comentarios.findMany({
      include: {
        usuario: true,
        avaliacaoLoja: true,
        avaliacaoProduto: true,
      },
    });
  }

  async update(id: number, usuarioId: number, data: comentariosdto) {
    const comentario = await this.prisma.comentarios.findUnique({
      where: { id },
    });

    if (!comentario) {
      throw new NotFoundException('Comentário não encontrado.');
    }

    if (comentario.usuario_id !== usuarioId) {
      throw new ForbiddenException(
        'Você não pode editar o comentário de outra pessoa.',
      );
    }

    return this.prisma.comentarios.update({
      where: { id },
      data: { conteudo: data.conteudo },
      include: {
        usuario: true,
        avaliacaoLoja: true,
        avaliacaoProduto: true,
      },
    });
  }

  async delete(id: number, usuarioId: number) {
    const comentarioexists = await this.prisma.comentarios.findUnique({
      where: { id },
    });

    if (!comentarioexists) throw new NotFoundException('Comentário não encontrado.');
    if (comentarioexists.usuario_id !== usuarioId) {
      throw new ForbiddenException('Você não pode excluir o comentário de outra pessoa.');
    }
    return await this.prisma.comentarios.delete({
      where: { id },
    });
  }

  async findOne(id: number) {
    const comentarioexists = await this.prisma.comentarios.findUnique({
      where: { id },
      include: {
        usuario: true,
        avaliacaoLoja: true,
        avaliacaoProduto: true,
      },
    });

    if (!comentarioexists) {
      throw new Error('Comentário não encontrado');
    }
    return comentarioexists;
  }
}
