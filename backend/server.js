// server.js
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Route for home page
app.get('/', (req, res) => {
  res.json({ 
    message: '🚀 Server is running!',
    endpoints: [
      '/api/products - Get all products',
      '/api/products?category=category_name - Filter by category'
    ]
  });
});

// Route to get products
app.get('/api/products', async (req, res) => {
  try {
    console.log('📦 Fetching products from database...');
    
    const { category } = req.query;
    
    let where = {};
    if (category) {
      where = { category: category };
    }
    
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
    res.status(500).json({ error: 'Server error' });
  }
});

// Route to test database
app.get('/api/test-db', async (req, res) => {
  try {
    const productCount = await prisma.product.count();
    const variantCount = await prisma.variant.count();
    
    res.json({
      message: '✅ Database is working',
      products: productCount,
      variants: variantCount
    });
  } catch (error) {
    res.status(500).json({ 
      error: '❌ Database error',
      details: error.message 
    });
  }
});

// POST endpoint to add new product
app.post('/api/products', async (req, res) => {
  try {
    const { name, price, category, inStock, image } = req.body;
    
    console.log('➕ Attempting to add new product:', { name, price, category });
    
    // Validate data
    if (!name || !price || !category) {
      return res.status(400).json({ 
        error: 'Missing required data: name, price, category' 
      });
    }
    
    if (typeof price !== 'number' || price <= 0) {
      return res.status(400).json({ 
        error: 'Price must be a positive number' 
      });
    }
    
    // Create new product
    const newProduct = await prisma.product.create({
      data: {
        name,
        price,
        image: image || 'https://via.placeholder.com/300x300/ecf0f1/000000?text=No+Image',
        category,
        inStock: inStock !== undefined ? inStock : true,
      },
      include: {
        variants: true
      }
    });
    
    console.log('✅ Product added successfully:', newProduct);
    res.status(201).json(newProduct);
    
  } catch (error) {
    console.error('❌ Error adding product:', error);
    res.status(500).json({ error: 'Failed to add product' });
  }
});

// DELETE endpoint to delete product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const productId = parseInt(req.params.id);
    
    console.log('🗑️ Attempting to delete product:', productId);
    
    // Delete variants first
    await prisma.variant.deleteMany({
      where: { productId: productId }
    });
    
    // Then delete the product
    const deletedProduct = await prisma.product.delete({
      where: { id: productId }
    });
    
    console.log('✅ Product deleted:', deletedProduct.name);
    res.json({ message: 'Product deleted successfully', product: deletedProduct });
    
  } catch (error) {
    console.error('❌ Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// PUT endpoint to update product
app.put('/api/products/:id', async (req, res) => {
  try {
    const productId = parseInt(req.params.id);
    const { name, price, category, inStock, image } = req.body;
    
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: { name, price, category, inStock, image },
      include: { variants: true }
    });
    
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

app.listen(3001, () => {
  console.log('🌐 Server running on http://localhost:3001');
  console.log('📊 Test: http://localhost:3001/api/products');
});