#  ShopMall - Full Stack E-Commerce Store

A modern, responsive e-commerce application built with React TypeScript frontend and Node.js TypeScript backend with Prisma ORM.

##  Project Structure

ShopMall/
├── frontend/ # React + TypeScript client
├── backend/ # Node.js + Express + Prisma server
└── README.md # Project documentation


##  Features

-  Product catalog with responsive cards
-  Category-based filtering
-  Shopping cart functionality  
-  Mobile-responsive design
-  Real-time stock management
-  Admin dashboard for product management

##  Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Running the Backend Server

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Set up database
npx prisma generate
npx prisma db push

# Seed sample data (optional)
npm run db:seed

# Start development server
node server.js

The backend will run on http://localhost:3001

#
Start-Process admin.html



#Running the Frontend Client

# Navigate to frontend directory  
cd frontend

# Install dependencies
npm install

# Start development server
npm start


# Integration Task - COMPLETED 
The frontend Product Card UI is fully connected to the backend Product API:

✅ Real-time Data Fetching: Products dynamically load from /api/products

✅ Dynamic Stock Status: "Add to Cart" buttons disable when inStock: false

✅ Category Filtering: Uses /api/products?category= endpoint for filtering

✅ Live Updates: Product availability instantly reflects in UI state




