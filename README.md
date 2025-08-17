# Kelontong API Frontend

> 🤖 **Developed with 100% AI**: This project was built using AI assistance for rapid development and modern UI/UX implementation.

Frontend untuk sistem pencatatan dan kasir kelontong menggunakan Next.js dengan tema warna pastel dan struktur atomic design.

## Features

- 🎨 **Luxury Design**: Antarmuka dengan gradient dan backdrop blur effects
- 🏗️ **Atomic Design**: Struktur komponen yang terorganisir (atoms, molecules, organisms, templates)
- 📱 **Fully Responsive**: Desain responsif untuk mobile, tablet, dan desktop
- 🔐 **JWT Authentication**: Sistem login dengan role-based access
- 📦 **Product Management**: CRUD produk dengan barcode scanning
- 🛍️ **Sales System**: Sistem penjualan dengan search suggestions
- 📋 **Stock Management**: Purchase tracking dan stock updates
- 📈 **Analytics Dashboard**: Comprehensive dashboard dengan profit tracking
- 📊 **Transaction History**: Riwayat transaksi dengan detail margin
- 👥 **User Management**: Kelola user dengan pagination dan search
- 💰 **Profit Tracking**: Real-time profit margin calculation

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling dengan tema pastel
- **Axios** - HTTP client
- **Lucide React** - Icons

## Struktur Folder

```
src/
├── app/                    # Next.js App Router
│   ├── dashboard/
│   ├── login/
│   ├── products/
│   └── cart/
├── components/             # Atomic Design Structure
│   ├── atoms/             # Button, Input, Card
│   ├── molecules/         # ProductCard, SearchBar
│   ├── organisms/         # Navbar
│   └── templates/         # DashboardLayout
├── features/              # Feature-based modules
│   ├── auth/
│   ├── products/
│   └── cart/
├── lib/                   # Utilities
│   └── api.ts            # API configuration
└── types/                 # TypeScript definitions
    └── api.ts
```

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.local.example .env.local
```

3. Run development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## API Integration

Frontend ini terintegrasi dengan Kelontong API yang menyediakan endpoint untuk:

- **Authentication**: JWT login, profile management
- **Products**: CRUD operations dengan barcode unique validation
- **Sales**: Real-time product search, auto payment creation
- **Stock**: Purchase transactions dengan cost tracking
- **Transactions**: Complete transaction history dengan margin calculation
- **Reports**: Advanced analytics dengan date filtering
- **Users**: Role-based user management dengan pagination
- **Categories**: Product categorization

## Design System

- **Gradient Cards**: Luxury gradient backgrounds dengan shadow effects
- **Backdrop Blur**: Modern glass-morphism effects
- **Responsive Grid**: Smart grid systems yang adapt ke screen size
- **Mobile-First**: Optimized untuk mobile dengan touch-friendly controls
- **Search Suggestions**: Real-time product search dengan dropdown
- **Editable Quantities**: Inline quantity editing dengan validation
- **Status Indicators**: Color-coded status untuk stock dan transactions
- **Margin Tracking**: Visual profit margin indicators

## Key Features Implementation

### Responsive Design
- **Mobile Cards**: Table data transforms to cards on mobile
- **Flexible Grids**: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` patterns
- **Touch Optimization**: Larger touch targets dan proper spacing
- **Adaptive Typography**: Font sizes scale across breakpoints

### Real-time Features
- **Product Search**: Live search dengan suggestions dropdown
- **Stock Validation**: Real-time stock checking saat add to cart
- **Margin Calculation**: Live profit margin calculation
- **Auto Payment**: Automatic cash payment creation untuk sales

### User Experience
- **Loading States**: Proper loading indicators
- **Error Handling**: User-friendly error messages
- **Toast Notifications**: Success/error feedback
- **Modal Dialogs**: Responsive modals dengan proper overflow handling

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Default Login

- **admin/password** - Full system access
- **manager/password** - Management features
- **cashier/password** - Sales operations