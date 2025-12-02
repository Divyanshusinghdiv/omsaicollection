#!/usr/bin/env python3
import json
import os
import re
from collections import defaultdict
import uuid

def clean_product_name(filename):
    """Extract clean product name from filename"""
    # Remove common patterns and hashtags
    name = filename.replace('.jpg', '').replace('.png', '')
    name = re.sub(r'#\w+', '', name)  # Remove hashtags
    name = re.sub(r'\s+', ' ', name)  # Normalize spaces
    name = name.strip(' .')
    
    # Remove trailing numbers in parentheses for variations
    name = re.sub(r'\s*\(\d+\)$', '', name)
    
    return name[:80]  # Limit length

def categorize_product(filename, name):
    """Categorize product based on filename and name"""
    filename_lower = filename.lower()
    name_lower = name.lower()
    
    # Wedding/Sherwani category
    if any(word in filename_lower for word in ['wedding', 'sherwani', 'achkan', 'groom', 'bride']):
        return 'wedding'
    
    # Kurta category  
    if any(word in filename_lower for word in ['kurta', 'banna', 'rajputana']):
        return 'kurtas'
    
    # Blazer category
    if any(word in filename_lower for word in ['blazer', 'hunting', 'coat', 'jacket']):
        return 'blazers'
    
    # Shirt category
    if any(word in filename_lower for word in ['shirt', 'sanganeri', 'bush']):
        return 'shirts'
    
    # Accessories
    if any(word in filename_lower for word in ['pocket', 'cigar', 'gun', 'sword', 'trouser']):
        return 'accessories'
    
    # Default to kurtas for traditional wear
    return 'kurtas'

def generate_price():
    """Generate realistic price range"""
    import random
    base_price = random.randint(800, 8000)
    original_price = int(base_price * random.uniform(1.2, 1.8))
    return base_price, original_price

def group_product_images():
    """Group images by product name"""
    products_dir = 'client/public/products'
    product_groups = defaultdict(list)
    
    for filename in os.listdir(products_dir):
        if filename.endswith(('.jpg', '.png')):
            clean_name = clean_product_name(filename)
            product_groups[clean_name].append(filename)
    
    return product_groups

def create_products_sql():
    """Generate SQL to insert all products"""
    product_groups = group_product_images()
    
    sql_statements = []
    
    for i, (product_name, image_files) in enumerate(product_groups.items(), 1):
        if not product_name.strip():
            continue
            
        product_id = f"prod_{i:03d}"
        category = categorize_product(image_files[0], product_name)
        price, original_price = generate_price()
        
        # Create image URLs array
        image_urls = [f'"/products/{img}"' for img in image_files]
        images_json = '[' + ','.join(image_urls) + ']'
        
        # Create product description
        description = f"Premium quality {product_name.lower()} crafted with traditional techniques. Perfect for weddings, festivals, and special occasions."
        
        sql = f"""
INSERT INTO products (
    id, name, description, price, original_price, category_id, brand,
    images, sizes, colors, in_stock, is_featured, is_trending, 
    rating, review_count, created_at
) VALUES (
    '{product_id}',
    '{product_name.replace("'", "''")}',
    '{description.replace("'", "''")}',
    '{price}.00',
    '{original_price}.00',
    '{category}',
    'Om Sai Collection',
    '{images_json}',
    '["S","M","L","XL","XXL"]',
    '["Maroon","Navy Blue","Golden","Cream"]',
    true,
    {str(i <= 15).lower()},
    {str(i <= 8).lower()},
    '{round(3.5 + (i % 3) * 0.5, 1)}',
    {15 + (i % 30)},
    CURRENT_TIMESTAMP
);"""
        sql_statements.append(sql)
    
    return sql_statements

if __name__ == "__main__":
    statements = create_products_sql()
    
    # Write to file
    with open('scripts/products_insert.sql', 'w') as f:
        f.write('\n'.join(statements))
    
    print(f"Generated {len(statements)} product insert statements")
    
    # Also print first few for verification
    for i, stmt in enumerate(statements[:3]):
        print(f"\nProduct {i+1}:")
        print(stmt[:200] + "...")