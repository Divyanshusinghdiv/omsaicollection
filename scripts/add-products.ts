import { db } from '../server/db.js';
import { products, categories } from '../shared/schema.js';
import { eq } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';

// Parse filename to extract product info
function parseFilename(filename: string) {
  // Remove .jpg extension
  const nameWithoutExt = filename.replace(/\.jpg$/i, '');
  
  // Split by underscore or space to identify parts
  const parts = nameWithoutExt.split(/[_]/);
  
  // Extract variant number (last part if it's a number)
  const lastPart = parts[parts.length - 1];
  const variantMatch = lastPart.match(/(\d+)$/);
  const variantNum = variantMatch ? parseInt(variantMatch[1]) : 1;
  
  // Remove variant number from the name
  let productName = nameWithoutExt.replace(/_\d+$/, '').replace(/-\d+$/, '');
  
  // Extract color if present (words like "black", "white", "brown", etc.)
  const colorKeywords = ['black', 'white', 'brown', 'cream', 'grey', 'pink', 'blue', 'green', 
                         'red', 'purple', 'olive', 'dustybrown', 'skyblue', 'light-brown', 
                         'reddish brown', 'Redwine'];
  let color = '';
  
  for (const colorKeyword of colorKeywords) {
    const colorRegex = new RegExp(`[_\\s]${colorKeyword}[_\\s]?`, 'i');
    if (colorRegex.test(productName)) {
      color = colorKeyword;
      productName = productName.replace(colorRegex, '_').replace(/_+/g, '_');
      break;
    }
  }
  
  // Clean up product name
  productName = productName
    .replace(/_color/gi, '')
    .replace(/_shirt/gi, '')
    .replace(/_coat/gi, '')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, ' ')
    .trim();
  
  return {
    productName,
    color,
    variant: variantNum,
    originalFilename: filename
  };
}

// Group images by product name
function groupImages(imageFiles: string[]) {
  const groups: Map<string, Array<{ filename: string; color: string; variant: number }>> = new Map();
  
  for (const file of imageFiles) {
    const parsed = parseFilename(file);
    const key = parsed.productName.toLowerCase();
    
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    
    groups.get(key)!.push({
      filename: file,
      color: parsed.color,
      variant: parsed.variant
    });
  }
  
  return groups;
}

// Map product names to categories
function mapToCategory(productName: string): string {
  const nameLower = productName.toLowerCase();
  
  if (nameLower.includes('sherwani') || nameLower.includes('engagement') || 
      nameLower.includes('groom') || nameLower.includes('jodhpuri')) {
    return 'sherwani';
  }
  if (nameLower.includes('blazer') || nameLower.includes('coat') || 
      nameLower.includes('bush') || nameLower.includes('pocket')) {
    return 'blazers';
  }
  if (nameLower.includes('shirt') || nameLower.includes('anganeri') || 
      nameLower.includes('sanganeri') || nameLower.includes('dear')) {
    return 'shirts';
  }
  if (nameLower.includes('wedding') || nameLower.includes('haldi') || 
      nameLower.includes('heritage') || nameLower.includes('outfit')) {
    return 'wedding';
  }
  
  return 'wedding'; // default category
}

// Generate product description
function generateDescription(productName: string, color: string): string {
  const nameLower = productName.toLowerCase();
  
  if (nameLower.includes('sherwani')) {
    return `Elegant ${color ? color + ' ' : ''}sherwani perfect for weddings and special occasions. Crafted with traditional Rajputana design elements.`;
  }
  if (nameLower.includes('blazer') || nameLower.includes('hunting')) {
    return `Traditional hunting ${color ? color + ' ' : ''}blazer featuring classic Rajputana style with modern comfort.`;
  }
  if (nameLower.includes('bush coat') || nameLower.includes('coat')) {
    return `Premium ${color ? color + ' ' : ''}coat with authentic heritage styling, perfect for formal occasions.`;
  }
  if (nameLower.includes('shirt')) {
    return `Handcrafted ${color ? color + ' ' : ''}shirt with traditional prints and contemporary fit.`;
  }
  if (nameLower.includes('outfit') || nameLower.includes('wedding')) {
    return `Complete ${color ? color + ' ' : ''}wedding outfit showcasing Rajputana heritage and elegance.`;
  }
  
  return `Traditional ${color ? color + ' ' : ''}menswear with authentic Rajputana craftsmanship.`;
}

async function main() {
  try {
    console.log('Starting product import...');
    
    // Read all image files
    const imagesDir = path.join(process.cwd(), 'attached_assets', 'images');
    const imageFiles = fs.readdirSync(imagesDir).filter(f => f.endsWith('.jpg'));
    
    console.log(`Found ${imageFiles.length} images`);
    
    // Group images by product
    const productGroups = groupImages(imageFiles);
    console.log(`Grouped into ${productGroups.size} unique products`);
    
    // Get all categories
    const allCategories = await db.select().from(categories);
    console.log(`Found ${allCategories.length} categories`);
    
    let createdCount = 0;
    
    // Create products
    for (const [productKey, images] of productGroups.entries()) {
      // Sort images by variant number
      images.sort((a, b) => a.variant - b.variant);
      
      // Get product name from first image
      const firstImage = images[0];
      const productName = parseFilename(firstImage.filename).productName;
      
      // Get category
      const categoryId = mapToCategory(productName);
      
      // Collect all colors
      const colors = [...new Set(images.map(img => img.color).filter(c => c))];
      const colorStr = colors.length > 0 ? colors.join(', ') : '';
      
      // Build image URLs
      const imageUrls = images.map(img => 
        `/attached_assets/images/${encodeURIComponent(img.filename)}`
      );
      
      // Generate description
      const description = generateDescription(productName, colorStr);
      
      // Determine price based on category
      let price = 2999;
      if (categoryId === 'sherwani') price = 8999;
      if (categoryId === 'blazers') price = 4999;
      if (categoryId === 'wedding') price = 6999;
      
      // Check if product already exists
      const existing = await db.select()
        .from(products)
        .where(eq(products.name, productName))
        .limit(1);
      
      if (existing.length === 0) {
        // Create product
        await db.insert(products).values({
          name: productName,
          description: description,
          price: price,
          categoryId: categoryId,
          images: imageUrls,
          sizes: ['M', 'L', 'XL', 'XXL'],
          colors: colorStr ? colorStr.split(', ') : [],
          stockQuantity: 50,
          isNewArrival: true,
          hasOffer: false
        });
        
        console.log(`✓ Created: ${productName} (${images.length} images, ${categoryId})`);
        createdCount++;
      } else {
        console.log(`- Skipped (exists): ${productName}`);
      }
    }
    
    console.log(`\n✅ Import complete! Created ${createdCount} products.`);
    process.exit(0);
    
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
