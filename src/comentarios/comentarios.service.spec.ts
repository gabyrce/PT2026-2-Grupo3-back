import { ForbiddenException } from '@nestjs/common';
import { ComentariosService } from './comentarios.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ComentariosService: autoria', () => {
  const create = jest.fn();
  const findUnique = jest.fn();
  const remove = jest.fn();
  const prisma = {
    comentarios: { create, findUnique, delete: remove },
  } as unknown as PrismaService;
  const service = new ComentariosService(prisma);

  beforeEach(() => jest.clearAllMocks());

  it('usa o usuário autenticado ao criar um comentário', async () => {
    create.mockResolvedValue({ id: 1 });
    await service.create({ avaliacao_prod_id: 4, conteudo: 'Gostei do produto.', usuario_id: 99 } as never, 2);
    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      data: { avaliacao_loja_id: undefined, avaliacao_prod_id: 4, conteudo: 'Gostei do produto.', usuario_id: 2 },
    }));
  });

  it('recusa exclusão por outra pessoa', async () => {
    findUnique.mockResolvedValue({ id: 1, usuario_id: 2 });
    await expect(service.delete(1, 3)).rejects.toThrow(ForbiddenException);
    expect(remove).not.toHaveBeenCalled();
  });
});
