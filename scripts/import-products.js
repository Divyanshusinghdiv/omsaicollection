import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Function to categorize products based on filename
function categorizeProduct(filename) {
  const lower = filename.toLowerCase();
  
  if (lower.includes('achkan') || lower.includes('sherwani')) {
    return 'sherwani';
  } else if (lower.includes('wedding') || lower.includes('groom')) {
    return 'sherwani';
  } else if (lower.includes('blazer') || lower.includes('coat') || lower.includes('formal')) {
    return 'shirts';
  } else if (lower.includes('kurta') || lower.includes('kurtha')) {
    return 'kurtas';
  } else if (lower.includes('pant') || lower.includes('trouser') || lower.includes('pajama')) {
    return 'pants';
  } else if (lower.includes('accessory') || lower.includes('dupatta') || lower.includes('turban')) {
    return 'accessories';
  } else {
    return 'kurtas'; // Default category
  }
}

// Function to extract product name from filename
function extractProductName(filename) {
  let name = filename.replace(/\.(jpg|jpeg|png)$/i, '');
  
  // Remove hashtags and extra text
  name = name.split('#')[0].trim();
  name = name.replace(/\([0-9]+\)$/, '').trim();
  name = name.replace(/Store.*$/i, '').trim();
  name = name.replace(/Om Sai collection.*$/i, '').trim();
  name = name.replace(/By -.*$/i, '').trim();
  name = name.replace(/🏬|🧿|🙏|🛍️|⚔️|👑|🤴|😍|💯|🔥|✨/g, '').trim();
  
  // Clean up the name
  name = name.replace(/\s+/g, ' ').trim();
  
  return name || 'Traditional Wear';
}

// Function to determine if it's a color variant
function getColorVariant(filename) {
  if (filename.includes('(1)') || filename.includes('(2)') || filename.includes('(3)') || filename.includes('(4)')) {
    return parseInt(filename.match(/\((\d+)\)/)?.[1] || '1');
  }
  return 1;
}

// Function to generate random price
function generatePrice(category) {
  const basePrices = {
    sherwani: { min: 2500, max: 8000 },
    kurtas: { min: 800, max: 2500 },
    shirts: { min: 1200, max: 3500 },
    pants: { min: 900, max: 2000 },
    accessories: { min: 300, max: 1500 }
  };
  
  const range = basePrices[category] || basePrices.kurtas;
  const price = Math.floor(Math.random() * (range.max - range.min) + range.min);
  const originalPrice = Math.floor(price * (1.2 + Math.random() * 0.3));
  
  return { price, originalPrice };
}

// Main function to process images
async function processImages() {
  const productsDir = path.join(__dirname, '../client/public/products');
  const files = fs.readdirSync(productsDir).filter(file => 
    file.endsWith('.jpg') || file.endsWith('.jpeg') || file.endsWith('.png')
  );

  const products = [];
  const productMap = new Map();

  files.forEach((file, index) => {
    const productName = extractProductName(file);
    const category = categorizeProduct(file);
    const colorVariant = getColorVariant(file);
    const { price, originalPrice } = generatePrice(category);
    
    // Create a unique key for the product
    const productKey = productName.toLowerCase().replace(/\s+/g, '-');
    
    if (productMap.has(productKey)) {
      // Add as color variant
      const existingProduct = productMap.get(productKey);
      existingProduct.images.push(`/products/${file}`);
      if (existingProduct.colors && existingProduct.colors.length < 4) {
        const colors = ['Maroon', 'Navy Blue', 'Golden', 'Cream', 'Royal Blue', 'Black', 'Wine'];
        existingProduct.colors.push(colors[existingProduct.colors.length] || 'Traditional');
      }
    } else {
      // Create new product
      const product = {
        id: `prod_${index + 1}`,
        name: productName,
        description: `Premium quality ${productName.toLowerCase()} crafted with traditional techniques. Perfect for weddings, festivals, and special occasions.`,
        price: price,
        originalPrice: originalPrice,
        images: [`/products/${file}`],
        category: category,
        isActive: true,
        isFeatured: Math.random() > 0.7,
        stock: Math.floor(Math.random() * 20) + 5,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Maroon'],
        tags: [category, 'traditional', 'wedding', 'festival'],
        rating: (4 + Math.random()).toFixed(1),
        reviews: Math.floor(Math.random() * 50) + 5
      };
      
      products.push(product);
      productMap.set(productKey, product);
    }
  });

  // Write products to JSON file
  const outputPath = path.join(__dirname, '../client/src/data/products.json');
  fs.writeFileSync(outputPath, JSON.stringify(products, null, 2));
  
  console.log(`Processed ${files.length} images into ${products.length} products`);
  console.log(`Products saved to: ${outputPath}`);
  
  return products;
}

// Run the script
processImages().catch(console.error);