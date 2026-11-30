import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categoriasPrincipais = [
  'Mercado',
  'Farmácia',
  'Beleza',
  'Moda',
  'Eletrônicos',
  'Jogos',
  'Brinquedos',
  'Casa',
];

const subcategoriasEletronicos = [
  'Celulares',
  'Notebooks',
  'TVs',
  'Acessórios',
  'Outros',
];

async function main() {
  for (const nome of categoriasPrincipais) {
    const existente = await prisma.categorias.findFirst({
      where: {
        nome,
        categoria_principal_id: null,
      },
    });

    if (!existente) {
      await prisma.categorias.create({
        data: { nome },
      });

      console.log(`Categoria criada: ${nome}`);
    }
  }

  const eletronicos = await prisma.categorias.findFirst({
    where: {
      nome: 'Eletrônicos',
      categoria_principal_id: null,
    },
  });

  if (!eletronicos) {
    throw new Error('Categoria Eletrônicos não encontrada.');
  }

  for (const nome of subcategoriasEletronicos) {
    const existente = await prisma.categorias.findFirst({
      where: {
        nome,
        categoria_principal_id: eletronicos.id,
      },
    });

    if (!existente) {
      await prisma.categorias.create({
        data: {
          nome,
          categoria_principal_id: eletronicos.id,
        },
      });

      console.log(`Subcategoria criada: ${nome}`);
    }
  }

  console.log('Cadastro de categorias concluído!');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
