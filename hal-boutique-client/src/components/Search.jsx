import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { searchProductsAPI } from '../services/products.api';
import { formatCurrencyVND } from '../services/api';
import './componentStyle/Cart.scss';

const Search = ({ setSearchControl, searchKeyword, setSearchKeyword }) => {
  const nav = useNavigate();
  const [query, setQuery] = useState(searchKeyword || '');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return undefined;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      const res = await searchProductsAPI(trimmed);
      setResults(res?.data || []);
      setLoading(false);
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleClose = () => {
    setSearchKeyword('');
    setSearchControl(false);
  };

  return (
    <section className="hm-drawer">
      <div className="hm-drawer_backdrop pointer" onClick={handleClose} />
      <div className="hm-drawer_panel">
        <div className="hm-drawer_header">
          <div>
            <span className="hm-eyebrow">TÌM KIẾM DANH MỤC</span>
            <h3>Khám Phá Tuyệt Tác Nội Thất</h3>
          </div>
          <button type="button" className="hm-drawer_close pointer" onClick={handleClose}>
            ✕
          </button>
        </div>

        <div className="hm-drawer_searchbox">
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập tên sản phẩm, chất liệu (óc chó, da bò Ý, đá cẩm thạch)..."
          />
        </div>

        <div className="hm-drawer_body">
          {loading && <p className="hm-drawer_empty">Đang tìm kiếm trong bộ sưu tập...</p>}

          {!loading && results && results.length === 0 && (
            <div className="hm-drawer_empty">
              <p>Không tìm thấy sản phẩm phù hợp với từ khóa &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                className="hm-btn hm-btn-outline"
                onClick={() => {
                  handleClose();
                  nav('/shop/all');
                }}
              >
                Xem toàn bộ sản phẩm
              </button>
            </div>
          )}

          {!loading &&
            results?.map((item) => (
              <div
                className="hm-cart-item pointer"
                key={item._id}
                onClick={() => {
                  handleClose();
                  nav(`/productdetail/${item.category}/${item._id}`);
                }}
              >
                <img
                  src={Array.isArray(item.img) ? item.img[0] : item.img}
                  alt={item.title}
                  className="hm-cart-item_img"
                />
                <div className="hm-cart-item_info">
                  <span className="hm-cart-item_meta">
                    {item.categoryName} • {item.sku}
                  </span>
                  <h4>{item.title}</h4>
                  <p className="hm-cart-item_variant">{item.dimensions}</p>
                  <div className="hm-cart-item_bottom">
                    <strong className="hm-cart-item_price">
                      {formatCurrencyVND(item.price)}
                    </strong>
                    <span className="hm-stock-pill">Sẵn kho: {item.warehouse}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default Search;
