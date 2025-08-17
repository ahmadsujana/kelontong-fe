import { Product } from '@/types/api';
import Card from '@/components/atoms/Card';
import Button from '@/components/atoms/Button';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const isLowStock = product.stock <= product.min_stock;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
          <span className={`px-2 py-1 text-xs rounded-full ${
            isLowStock ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
          }`}>
            Stock: {product.stock}
          </span>
        </div>
        
        <div className="text-sm text-gray-600">
          <p>Barcode: {product.barcode}</p>
          <p>Category: {product.category}</p>
        </div>
        
        <div className="flex justify-between items-center">
          <div>
            <p className="text-lg font-bold text-green-600">
              Rp {product.price.toLocaleString('id-ID')}
            </p>
            <p className="text-sm text-gray-500">
              Cost: Rp {product.cost.toLocaleString('id-ID')}
            </p>
          </div>
          
          {onAddToCart && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => onAddToCart(product)}
              disabled={product.stock === 0}
            >
              Add to Cart
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}