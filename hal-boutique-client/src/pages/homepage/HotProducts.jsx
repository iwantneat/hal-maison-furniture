import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';

const HotProducts = ({ products }) => {
  const list = products || [null, null, null];

  return (
    <section className="hm-featured hm-container">
      <div className="hm-section-head is-split">
        <div>
          <span className="hm-eyebrow">MASTERPIECES</span>
          <h2>Tuyệt Tác Nội Thất Biểu Tượng</h2>
        </div>
        <Link to="/shop/all" className="hm-btn hm-btn-outline">
          Xem tất cả sản phẩm
        </Link>
      </div>

      <div className="hm-product-grid-3">
        {list.map((prod, idx) => (
          <ProductCard product={prod} key={prod?._id || idx} />
        ))}
      </div>
    </section>
  );
};

export default HotProducts;
