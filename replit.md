# Bozorcha - E-commerce Platform

## Overview

Bozorcha is a comprehensive e-commerce platform designed specifically for Uzbek local producers, farmers, artisans, and chefs to sell their products online. The platform features a modern React frontend with a Node.js/Express backend, PostgreSQL database integration, and AI-powered features for content generation and customer support. The application is built with a focus on local culture and the Uzbek language, providing an intuitive marketplace experience for both sellers and buyers.

## Recent Changes (January 11, 2025)

### ✅ Completed Features:
- **Database Schema**: Complete PostgreSQL schema with Drizzle ORM integration
- **AI Integration**: Dual AI system with GPT-4 (OpenAI) and Gemini 1.5 Flash for content generation
- **Admin Panel**: Full-featured admin dashboard with AI blog generation capabilities
- **Payment System**: Comprehensive payment interface supporting Uzbek payment methods (Humo, UzCard, Click, Payme)
- **Security Features**: Advanced security settings page with 2FA, password management, and activity monitoring
- **SEO Optimization**: Meta tags component with structured data and Open Graph support
- **Sample Data**: Database seeded with authentic Uzbek content and products
- **Navigation**: Mobile-responsive navigation with modern UI components

### 🚀 New Integrations:
- **Gemini 1.5 Flash**: Added for blog post generation and Telegram post creation
- **Payment Gateway Ready**: Infrastructure for Uzbek payment systems
- **Enhanced Security**: Two-factor authentication framework
- **Mobile-First Navigation**: Responsive design with touch-friendly interactions

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built using **React 18** with **TypeScript** and follows a component-based architecture. The frontend uses **Wouter** for lightweight routing instead of React Router, and **TanStack Query** for server state management. The UI is built with **shadcn/ui** components on top of **Radix UI** primitives, styled with **Tailwind CSS** using a custom design system with Uzbek-themed colors and cultural elements.

Key architectural decisions:
- **Component Structure**: Organized into feature-based folders (product, seller, blog, chat, layout) with reusable UI components
- **State Management**: TanStack Query for server state, local React state for UI state
- **Styling**: Tailwind CSS with CSS custom properties for theming and dark mode support
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas
- **Mobile-First Design**: Responsive design with custom mobile breakpoints and touch-friendly interactions

### Backend Architecture
The server-side is built with **Node.js** and **Express** following a layered architecture pattern. The application uses **Drizzle ORM** for database operations with type-safe schema definitions and migrations.

Key architectural decisions:
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Storage Pattern**: Repository pattern implemented through the storage interface for data access abstraction
- **Route Organization**: RESTful API design with modular route handlers
- **Error Handling**: Centralized error handling middleware with structured error responses
- **Development Setup**: Vite integration for development with hot module replacement

### Data Storage Solutions
The application uses **PostgreSQL** as the primary database with **Neon** as the serverless PostgreSQL provider. The database schema is managed through **Drizzle ORM** with the following core entities:

- **Users**: Customer and seller authentication and profiles
- **Sellers**: Business profiles with verification status and ratings
- **Categories**: Product categorization with icons and colors
- **Products**: Product catalog with images, pricing, and seller associations
- **Orders**: Order management with items and status tracking
- **Cart**: Shopping cart functionality with user sessions
- **Blog Posts**: AI-generated content with categories and metadata
- **Reviews**: Product rating and review system

The schema uses UUID primary keys and maintains referential integrity through foreign key constraints.

### Authentication and Authorization
The application implements a role-based authentication system with three user types:
- **Customers**: Regular users who can browse and purchase products
- **Sellers**: Verified business users who can list and manage products
- **Admins**: Platform administrators with full system access

Session management is handled through PostgreSQL-backed sessions using `connect-pg-simple`.

### External Dependencies

**Database Services**:
- Neon Database (PostgreSQL): Serverless PostgreSQL database hosting
- Drizzle ORM: Type-safe database toolkit and query builder

**AI Services**:
- OpenAI GPT-4o: Powers multiple AI features including:
  - Product description generation in Uzbek language
  - Blog post content creation
  - Chatbot customer support responses
  - Administrative report generation

**UI and Styling**:
- shadcn/ui: Component library built on Radix UI primitives
- Radix UI: Headless UI components for accessibility
- Tailwind CSS: Utility-first CSS framework
- Lucide React: Icon library
- Google Fonts (Inter): Typography system

**Development Tools**:
- Vite: Build tool and development server
- TypeScript: Type safety across the application
- ESBuild: Fast JavaScript bundler for production builds

**Third-Party Integrations**:
- Font Awesome: Additional icon set for cultural elements
- Date-fns: Date manipulation with Uzbek locale support
- n8n: Workflow automation for email notifications and order processing (referenced in documentation)

The platform is designed to be culturally relevant to the Uzbek market with localized content, traditional color schemes, and support for local business practices.