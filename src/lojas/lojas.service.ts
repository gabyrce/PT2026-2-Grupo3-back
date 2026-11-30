import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { lojasdto } from './lojas.dto';
import { removeStoredProductImage } from '../img_product/image-storage';
import { removeStoredStoreImage } from './image-storage';

@Injectable()
export class LojasService {
  private readonly logger = new Logger(LojasService.name);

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
    const loja = await this.requireOwner(id, usuarioId);

    const { removida, imagensProduto } = await this.prisma.$transaction(async (tx) => {
      const produtos = await tx.produtos.findMany({
        where: { loja_id: id },
        select: {
          id: true,
          imagens: { select: { image_url: true } },
        },
      });
      const produtoIds = produtos.map((produto) => produto.id);
      const imagensProduto = produtos.flatMap((produto) =>
        produto.imagens.map((imagem) => imagem.image_url),
      );

      const avaliacoesLoja = await tx.avaliacaoLojas.findMany({
        where: { loja_id: id },
        select: { id: true },
      });
      const avaliacoesProduto = await tx.avaliacaoProdutos.findMany({
        where: { produto_id: { in: produtoIds } },
        select: { id: true },
      });

      await tx.comentarios.deleteMany({
        where: {
          OR: [
            { avaliacao_loja_id: { in: avaliacoesLoja.map((avaliacao) => avaliacao.id) } },
            { avaliacao_prod_id: { in: avaliacoesProduto.map((avaliacao) => avaliacao.id) } },
          ],
        },
      });
      await tx.avaliacaoLojas.deleteMany({ where: { loja_id: id } });
      await tx.avaliacaoProdutos.deleteMany({
        where: { produto_id: { in: produtoIds } },
      });
      await tx.imagensProduto.deleteMany({
        where: { produto_id: { in: produtoIds } },
      });
      await tx.produtos.deleteMany({ where: { loja_id: id } });

      const removida = await tx.lojas.delete({ where: { id } });
      return { removida, imagensProduto };
    });

    for (const url of new Set(imagensProduto)) {
      try {
        const aindaEmUso = await this.prisma.imagensProduto.count({
          where: { image_url: url },
        });
        if (aindaEmUso) continue;
        await removeStoredProductImage(url);
      } catch (error) {
        this.logger.warn(`Não foi possível remover uma imagem do produto: ${String(error)}`);
      }
    }
    for (const url of new Set([loja.logo_url, loja.banner_url, loja.sticker_url])) {
      if (!url) continue;
      try {
        const aindaEmUso = await this.prisma.lojas.count({
          where: {
            OR: [{ logo_url: url }, { banner_url: url }, { sticker_url: url }],
          },
        });
        if (aindaEmUso) continue;
        await removeStoredStoreImage(url);
      } catch (error) {
        this.logger.warn(`Não foi possível remover uma imagem da loja: ${String(error)}`);
      }
    }

    return removida;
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
