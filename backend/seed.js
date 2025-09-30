// seed.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting to seed data...');
  
  // Clean old data
  await prisma.variant.deleteMany();
  await prisma.product.deleteMany();

  // Add new products
  const product1 = await prisma.product.create({
    data: {
      name: 'Sports T-Shirt',
      price: 29.99,
      image: 'https://via.placeholder.com/300x300/3498db/ffffff?text=T-Shirt',
      category: 'Clothing',
      inStock: true,
    },
  });

  const product2 = await prisma.product.create({
    data: {
      name: 'Sports Shoes',
      price: 89.99,
      image: 'https://via.placeholder.com/300x300/e74c3c/ffffff?text=Shoes',
      category: 'Footwear',
      inStock: true,
    },
  });

  const product3 = await prisma.product.create({
    data: {
      name: 'Smart Watch',
      price: 199.99,
      image: 'https://via.placeholder.com/300x300/2ecc71/ffffff?text=Watch',
      category: 'Electronics',
      inStock: false,
    },
  });

  // Add variants
  await prisma.variant.createMany({
    data: [
      { name: 'Size', value: 'Small', productId: product1.id },
      { name: 'Size', value: 'Medium', productId: product1.id },
      { name: 'Size', value: 'Large', productId: product1.id },
      { name: 'Size', value: '40', productId: product2.id },
      { name: 'Size', value: '42', productId: product2.id },
      { name: 'Size', value: '44', productId: product2.id },
    ],
  });

  console.log('✅ Data seeded successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());