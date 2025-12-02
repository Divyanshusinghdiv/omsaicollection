# Om Sai Collection E-Commerce Application

## Overview

Om Sai Collection is a full-stack e-commerce application designed for selling traditional Indian menswear. It features a modern React frontend, a Node.js/Express backend, and uses PostgreSQL with Drizzle ORM for data management. The application supports a complete e-commerce flow, including product browsing, cart management, multiple payment options (COD and UPI/Card via Razorpay), and an admin panel for managing products, categories, and promotional banners. The project aims to provide a seamless shopping experience for traditional Indian attire with a focus on user experience and robust backend functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter
- **State Management**: Zustand (for cart persistence)
- **Styling**: Tailwind CSS with shadcn/ui components and Radix UI primitives
- **Build Tool**: Vite

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ES modules)
- **Database**: PostgreSQL (Neon serverless)
- **ORM**: Drizzle ORM
- **Session Management**: Express sessions with PostgreSQL store
- **API Design**: RESTful API with JSON responses

### Database Design
- **Key Entities**: Categories, Products, Cart Items, Banners, Orders, Order Items.
- **Features**: Product categorization, detailed product information (variants, images), session-based cart, promotional banner management, and comprehensive order tracking.

### Core Features & Implementations
- **Payment System**: Full checkout flow with customer details collection, COD (with surcharge), and UPI payments via Razorpay integration. Card payment option removed per business requirements. Includes backend API routes for order creation and payment processing.
- **Admin Panel**: Comprehensive CRUD operations for managing products, categories, banners, and orders.
  - **Product Management**: Simplified image input with direct internet URL support (admins paste image links)
  - **Category Management**: Create, edit, delete categories with active/inactive status toggle
  - **Banner Management**: Dynamic promotional banners with visibility control
  - **Order Management** (NEW): Complete order tracking system with customer details, payment info, and parcel dispatch status. Visual distinction for new orders (< 7 days with green border/badge). Toggle switch for marking parcels as sent.
- **Image Management**: Robust handling of product images with URL encoding fixes, image carousels for multi-image products. Admins can use both local images and external internet URLs.
- **Product Display**: Dynamic product listings, "Shop by Category" section, "New Arrivals" and "Offers" pages. Red "Add to Cart" button for better visibility.
- **Branding**: Customizable branding (logo, color schemes - yellow-white-red), and updated contact information.
- **UI/UX Decisions**: Focus on a clean, modern design with responsive layouts, intuitive navigation, and accessible UI components.

## External Dependencies

- **@neondatabase/serverless**: PostgreSQL database connection.
- **drizzle-orm**: Type-safe ORM for PostgreSQL.
- **@tanstack/react-query**: Server state management and caching.
- **zustand**: Client-side state management.
- **@radix-ui/*** : Accessible UI component primitives.
- **Razorpay**: Payment gateway for UPI and Card payments.
- **WhatsApp Business API**: For customer communication and order processing.
- **Vercel**: Deployment platform (configured via `vercel.json`).