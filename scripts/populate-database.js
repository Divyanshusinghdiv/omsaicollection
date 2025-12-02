import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from "ws";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function populateDatabase() {
  const client = await pool.connect();
  
  try {
    // Read the products JSON file
    const productsPath = path.join(__dirname, '../client/src/data/products.json');
    const productsData = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
    
    // First, clear and insert categories
    await client.query('DELETE FROM categories');
    
    const categories = [
      { id: 'sherwani', name: 'Sherwani', description: 'Traditional wedding and formal wear', icon: 'fas fa-crown', is_active: true },
      { id: 'kurtas', name: 'Kurtas', description: 'Traditional and casual kurtas', icon: 'fas fa-user-tie', is_active: true },
      { id: 'shirts', name: 'Shirts', description: 'Formal shirts and blazers', icon: 'fas fa-shirt', is_active: true },
      { id: 'pants', name: 'Pants', description: 'Traditional and formal pants', icon: 'fas fa-vest', is_active: true },
      { id: 'accessories', name: 'Accessories', description: 'Traditional accessories', icon: 'fas fa-gem', is_active: true },
      { id: 'offers', name: 'Offers', description: 'Special offers and discounts', icon: 'fas fa-tags', is_active: true }
    ];
    
    for (const category of categories) {
      const categoryQuery = `
        INSERT INTO categories (id, name, description, icon, is_active, created_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
      `;
      
      await client.query(categoryQuery, [
        category.id,
        category.name,
        category.description,
        category.icon,
        category.is_active
      ]);
    }
    
    console.log('Successfully updated categories!');
    console.log(`Inserting ${productsData.length} products into database...`);
    
    for (const product of productsData) {
      const query = `
        INSERT INTO products (
          id, name, description, price, original_price, 
          images, category_id, in_stock, is_featured, 
          sizes, colors, rating, review_count,
          created_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW()
        )
      `;
      
      const values = [
        product.id,
        product.name,
        product.description,
        product.price,
        product.originalPrice,
        JSON.stringify(product.images),
        product.category,
        product.isActive,
        product.isFeatured,
        JSON.stringify(product.sizes),
        JSON.stringify(product.colors),
        parseFloat(product.rating),
        product.reviews
      ];
      
      await client.query(query, values);
    }
    
    console.log('Successfully populated database with products!');
    
  } catch (error) {
    console.error('Error populating database:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

populateDatabase();