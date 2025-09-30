import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const PORT = process.env.PORT || 3001;
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(express.json());

// Routes - Make sure these routes exist
app.get('/api/products', async (req, res) => {
  try {
    const { category } = req.query;
    
    console.log('📦 Fetching products from database...');
    
    const where = category ? { category: category as string } : {};
    
    const products = await prisma.product.findMany({
      where,
      include: {
        variants: true
      },
      orderBy: {
        id: 'asc'
      }
    });
    
    console.log(`✅ Successfully fetched ${products.length} products`);
    res.json(products);
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Basic route for verification
app.get('/', (req, res) => {
  res.json({ 
    message: '🚀 Server is running!',
    endpoints: [
      '/api/products',
      '/api/products/:id', 
      '/api/products?category=category_name'
    ]
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});