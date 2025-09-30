const API_URL = 'http://localhost:3001/api';

// DOM Elements
const addProductForm = document.getElementById('addProductForm');
const productsTable = document.getElementById('productsTable');
const loadingMessage = document.getElementById('loadingMessage');
const alert = document.getElementById('alert');

// Statistics Elements
const totalProductsElement = document.getElementById('totalProducts');
const inStockProductsElement = document.getElementById('inStockProducts');
const outOfStockProductsElement = document.getElementById('outOfStockProducts');
const totalValueElement = document.getElementById('totalValue');

// Load products on startup
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
});

// Show alert message
function showAlert(message, type = 'success') {
    alert.textContent = message;
    alert.className = `alert ${type} show`;
    
    setTimeout(() => {
        alert.classList.remove('show');
    }, 4000);
}

// Validate data
function validateProductData(product) {
    const errors = [];

    // Validate name
    if (!product.name || product.name.trim().length < 2) {
        errors.push('Product name must be at least 2 characters');
        document.getElementById('nameError').textContent = 'Product name is required (minimum 2 characters)';
    } else {
        document.getElementById('nameError').textContent = '';
    }

    // Validate price
    if (!product.price || product.price <= 0) {
        errors.push('Price must be a positive number');
        document.getElementById('priceError').textContent = 'Price must be a positive number';
    } else {
        document.getElementById('priceError').textContent = '';
    }

    // Validate category
    if (!product.category || product.category.trim().length < 2) {
        errors.push('Category must be at least 2 characters');
        document.getElementById('categoryError').textContent = 'Category is required (minimum 2 characters)';
    } else {
        document.getElementById('categoryError').textContent = '';
    }

    // Validate image URL (if provided)
    if (product.image && !isValidUrl(product.image)) {
        errors.push('Image URL is invalid');
        document.getElementById('imageError').textContent = 'Image URL is invalid';
    } else {
        document.getElementById('imageError').textContent = '';
    }

    return errors;
}

// Validate URL
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

// Add new product
async function addProduct(event) {
    event.preventDefault();
    
    const product = {
        name: document.getElementById('name').value.trim(),
        price: parseFloat(document.getElementById('price').value),
        category: document.getElementById('category').value.trim(),
        image: document.getElementById('image').value.trim(),
        inStock: document.getElementById('inStock').checked
    };

    // Validate data
    const errors = validateProductData(product);
    
    if (errors.length > 0) {
        showAlert('❌ There are errors in the data: ' + errors.join(', '), 'error');
        return;
    }

    // Set default image if no URL provided
    if (!product.image) {
        product.image = 'https://via.placeholder.com/300x300/ecf0f1/000000?text=No+Image';
    }

    try {
        const response = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(product)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to add product');
        }

        const newProduct = await response.json();
        
        showAlert('✅ Product added successfully!', 'success');
        clearForm();
        loadProducts();
        
    } catch (error) {
        console.error('Error adding product:', error);
        showAlert('❌ Failed to add product: ' + error.message, 'error');
    }
}

// Fetch and display products
async function loadProducts() {
    try {
        loadingMessage.style.display = 'block';
        productsTable.style.display = 'none';

        const response = await fetch(`${API_URL}/products`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch data');
        }

        const products = await response.json();
        
        displayProducts(products);
        updateStatistics(products);
        
    } catch (error) {
        console.error('Error loading products:', error);
        showAlert('❌ Failed to load products: ' + error.message, 'error');
        productsTable.innerHTML = '<div class="empty-state">Failed to load products</div>';
    } finally {
        loadingMessage.style.display = 'none';
        productsTable.style.display = 'block';
    }
}

// Display products in table
function displayProducts(products) {
    if (products.length === 0) {
        productsTable.innerHTML = `
            <div class="empty-state">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📦</div>
                <h3>No products available</h3>
                <p>Start by adding a new product using the form above</p>
            </div>
        `;
        return;
    }

    let html = `
        <div class="table-header">
            <div>Product</div>
            <div>Price</div>
            <div>Category</div>
            <div>Status</div>
            <div>Actions</div>
        </div>
    `;

    products.forEach(product => {
        const isAvailable = product.inStock;
        const statusText = isAvailable ? 'Available' : 'Out of Stock';
        const statusClass = isAvailable ? 'status-available' : 'status-unavailable';
        const toggleButtonText = isAvailable ? '❌ Disable' : '✅ Enable';
        const toggleButtonClass = isAvailable ? 'btn-warning' : 'btn-success';
        
        html += `
            <div class="table-row">
                <div class="table-cell" data-label="Product">
                    <div class="product-info">
                        <img src="${product.image}" alt="${product.name}" class="product-image" 
                             onerror="this.src='https://via.placeholder.com/40x40/ecf0f1/000000?text=IMG'">
                        <div>
                            <div class="product-name">${product.name}</div>
                            <div class="product-category">${product.category}</div>
                        </div>
                    </div>
                </div>
                <div class="table-cell" data-label="Price">
                    <span class="product-price">$${product.price.toFixed(2)}</span>
                </div>
                <div class="table-cell" data-label="Category">
                    ${product.category}
                </div>
                <div class="table-cell" data-label="Status">
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </div>
                <div class="table-cell" data-label="Actions">
                    <div class="table-actions">
                        <button class="btn ${toggleButtonClass}" onclick="toggleAvailability(${product.id}, ${!product.inStock})">
                            ${toggleButtonText}
                        </button>
                        <button class="btn btn-danger" onclick="deleteProduct(${product.id})">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    productsTable.innerHTML = html;
}

// Update statistics
function updateStatistics(products) {
    const totalProducts = products.length;
    const inStockProducts = products.filter(p => p.inStock).length;
    const outOfStockProducts = totalProducts - inStockProducts;
    const totalValue = products.reduce((sum, product) => sum + product.price, 0);

    totalProductsElement.textContent = totalProducts;
    inStockProductsElement.textContent = inStockProducts;
    outOfStockProductsElement.textContent = outOfStockProducts;
    totalValueElement.textContent = `$${totalValue.toFixed(2)}`;
}

// Toggle availability status
async function toggleAvailability(productId, newStatus) {
    const action = newStatus ? 'enable' : 'disable';
    
    if (!confirm(`⚠️ Are you sure you want to ${action} this product?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/products/${productId}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inStock: newStatus
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update product status');
        }

        const updatedProduct = await response.json();
        
        showAlert(`✅ Product "${updatedProduct.name}" ${action}d successfully!`, 'success');
        loadProducts();
        
    } catch (error) {
        console.error('Error updating product:', error);
        showAlert(`❌ Failed to ${action} product: ${error.message}`, 'error');
    }
}

// Delete product
async function deleteProduct(id) {
    if (!confirm('⚠️ Are you sure you want to delete this product? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/products/${id}`, { 
            method: 'DELETE' 
        });

        if (!response.ok) {
            throw new Error('Failed to delete product');
        }

        showAlert('✅ Product deleted successfully!', 'success');
        loadProducts();
        
    } catch (error) {
        console.error('Error deleting product:', error);
        showAlert('❌ Failed to delete product: ' + error.message, 'error');
    }
}

// Clear form
function clearForm() {
    addProductForm.reset();
    
    // Clear error messages
    document.querySelectorAll('.error-message').forEach(el => {
        el.textContent = '';
    });
    
    showAlert('🧹 Form cleared', 'warning');
}

// Export products
function exportProducts() {
    showAlert('⏳ Preparing export data...', 'warning');
    // Export functionality can be added here later
}

// Add event listener for form
addProductForm.addEventListener('submit', addProduct);

// Auto refresh every 30 seconds
setInterval(loadProducts, 30000);