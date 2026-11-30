import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { LojasService } from './lojas.service';
import { PrismaService } from '../prisma/prisma.service';

describe('LojasService: permissão de edição e exclusão', () => {
  const findUnique = jest.fn();
  const update = jest.fn();
  const remove = jest.fn();
  const prisma = {
    lojas: { findUnique, update, delete: remove },
  } as unknown as PrismaService;
  const service = new LojasService(prisma);

  beforeEach(() => jest.clearAllMocks());

  it('recusa a alteração de uma loja de outra pessoa', async () => {
    findUnique.mockResolvedValue({ id: 7, usuario_id: 2 });
    await expect(service.update(7, 3, { nome: 'Outro nome' })).rejects.toThrow(ForbiddenException);
    expect(update).not.toHaveBeenCalled();
  });

  it('recusa a exclusão de uma loja de outra pessoa', async () => {
    findUnique.mockResolvedValue({ id: 7, usuario_id: 2 });
    await expect(service.delete(7, 3)).rejects.toThrow(ForbiddenException);
    expect(remove).not.toHaveBeenCalled();
  });

  it('preserva o dono mesmo se o corpo da edição enviar outro usuario_id', async () => {
    findUnique.mockResolvedValue({ id: 7, usuario_id: 2 });
    update.mockResolvedValue({ id: 7, usuario_id: 2, nome: 'Novo nome' });
    await service.update(7, 2, { nome: 'Novo nome', usuario_id: 3 } as never);
    expect(update).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { nome: 'Novo nome', descricao: undefined, categoria_id: undefined },
      include: { categoria: true },
    });
  });

  it('informa quando a loja não existe', async () => {
    findUnique.mockResolvedValue(null);
    await expect(service.delete(7, 2)).rejects.toThrow(NotFoundException);
  });
});
