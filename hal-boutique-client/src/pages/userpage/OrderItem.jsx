import { useNavigate } from 'react-router-dom';
import { formatCurrencyVND } from '../../services/api';

function OrderItem({ item }) {
  const nav = useNavigate();

  return (
    <div
      className="hm-order-item pointer"
      onClick={() => nav(`/productdetail/${item.category || 'phong-khach'}/${item.id}`)}
    >
      <img src={item.img || '/images/furniture/hero-living.jpg'} alt={item.title} />
      <div className="hm-order-item_info">
        <strong>{item.title}</strong>
        <span>Phiên bản: {item.variant || item.size || 'Tiêu chuẩn'}</span>
        <span>Số lượng: ×{item.quantity} • Giao lắp White-Glove</span>
      </div>
      <div className="hm-order-item_price">
        {formatCurrencyVND(item.subtotal || (item.price || 0) * (item.quantity || 1))}
      </div>
    </div>
  );
}

export default OrderItem;
