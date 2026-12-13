import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ProductCard from '../../components/ProductCard';
import { fetchProducts, fetchCategories } from '../../services/products.api';
import './productpage.scss';

const PRICE_RANGES = [
  { id: 'all', label: 'Mọi mức đầu tư', minPrice: '', maxPrice: '' },
  { id: 'under50', label: 'Dưới 50 triệu ₫', minPrice: '', maxPrice: '50000000' },
  { id: '50to100', label: '50 – 100 triệu ₫', minPrice: '50000000', maxPrice: '100000000' },
  { id: 'over100', label: 'Trên 100 triệu ₫', minPrice: '100000000', maxPrice: '' },
];

const COLLECTION_OPTIONS = [
  { id: 'all', label: 'Tất cả Bộ sưu tập' },
  { id: 'milano-heritage', label: 'Milano Heritage 2026' },
  { id: 'nordic-quiet-luxury', label: 'Nordic Quiet Luxury' },
  { id: 'atelier-architectural', label: 'Atelier Architectural' },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Tuyển chọn nổi bật' },
  { id: 'newest', label: 'Mới ra mắt 2026' },
  { id: 'price_asc', label: 'Giá: Thấp đến Cao' },
  { id: 'price_desc', label: 'Giá: Cao đến Thấp' },
  { id: 'rating', label: 'Đánh giá cao nhất' },
];

const Shoppage = () => {
  const { category = 'all' } = useParams();
  const nav = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState(null);
  const [subCategory, setSubCategory] = useState(searchParams.get('subCategory') || 'all');
  const [collection, setCollection] = useState(searchParams.get('collection') || 'all');
  const [priceTier, setPriceTier] = useState('all');
  const [sort, setSort] = useState('featured');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    fetchCategories().then((res) => {
      if (res?.data) setCategories(res.data);
    });
  }, []);

  useEffect(() => {
    setSubCategory(searchParams.get('subCategory') || 'all');
    setCollection(searchParams.get('collection') || 'all');
  }, [category, searchParams]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setProducts(null);
    const tier = PRICE_RANGES.find((p) => p.id === priceTier) || PRICE_RANGES[0];

    fetchProducts({
      category,
      subCategory,
      collection,
      minPrice: tier.minPrice,
      maxPrice: tier.maxPrice,
      q: keyword.trim(),
      sort,
    }).then((res) => {
      setProducts(res?.data || []);
    });
  }, [category, subCategory, collection, priceTier, sort, keyword]);

  const currentCat = categories.find((c) => c.id === category);
  const pageTitle = currentCat ? currentCat.name : 'Toàn Bộ Tuyệt Tác Nội Thất';
  const pageDesc =
    currentCat?.description ||
    'Khám phá trọn bộ danh mục nội thất chế tác thủ công dành cho Phòng Khách, Phòng Ăn, Phòng Ngủ Master và Phòng Làm Việc Lãnh Đạo.';

  const resetFilters = () => {
    setSubCategory('all');
    setCollection('all');
    setPriceTier('all');
    setSort('featured');
    setKeyword('');
    setSearchParams({});
  };

  const hasActiveFilters =
    subCategory !== 'all' ||
    collection !== 'all' ||
    priceTier !== 'all' ||
    keyword.trim() !== '';

  return (
    <main className="hm-shop">
      <section className="hm-shop_hero">
        <div className="hm-container">
          <p className="hm-shop_breadcrumb">
            <Link to="/">Trang chủ</Link> / <span>Không gian & Sản phẩm</span> /{' '}
            <strong>{pageTitle}</strong>
          </p>
          <span className="hm-eyebrow">{currentCat?.subtitle || 'BESPOKE CATALOG 2026'}</span>
          <h1>{pageTitle}</h1>
          <p className="hm-shop_desc">{pageDesc}</p>

          <div className="hm-shop_room-pills">
            <button
              type="button"
              className={`hm-pill pointer ${category === 'all' ? 'is-active' : ''}`}
              onClick={() => nav('/shop/all')}
            >
              Tất cả không gian
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                className={`hm-pill pointer ${category === cat.id ? 'is-active' : ''}`}
                onClick={() => nav(`/shop/${cat.id}`)}
              >
                {cat.name} ({cat.productCount})
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-shop_toolbar">
        <div className="hm-container hm-shop_toolbar-inner">
          <div className="hm-shop_filters">
            {currentCat?.subCategories?.length > 0 && (
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                aria-label="Phân loại chi tiết"
              >
                <option value="all">Tất cả dòng {currentCat.name}</option>
                {currentCat.subCategories.map((sub) => (
                  <option value={sub.id} key={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            )}

            <select
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              aria-label="Bộ sưu tập"
            >
              {COLLECTION_OPTIONS.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              value={priceTier}
              onChange={(e) => setPriceTier(e.target.value)}
              aria-label="Mức giá"
            >
              {PRICE_RANGES.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              className="hm-shop_kw"
              placeholder="Lọc theo chất liệu, tên..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />

            {hasActiveFilters && (
              <button type="button" className="hm-shop_clear pointer" onClick={resetFilters}>
                Xóa bộ lọc ✕
              </button>
            )}
          </div>

          <div className="hm-shop_sort">
            <span className="hm-shop_count">
              {products ? `${products.length} tuyệt tác` : 'Đang tải...'}
            </span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sắp xếp">
              {SORT_OPTIONS.map((s) => (
                <option value={s.id} key={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="hm-container hm-shop_content">
        {!products ? (
          <div className="hm-shop_grid">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <ProductCard key={n} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="hm-shop_empty">
            <h3>Không tìm thấy thiết kế phù hợp với bộ lọc hiện tại</h3>
            <p>Quý khách có thể xóa điều kiện lọc hoặc đặt lịch chế tác Bespoke theo yêu cầu riêng.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button type="button" className="hm-btn hm-btn-primary" onClick={resetFilters}>
                Xem lại tất cả sản phẩm
              </button>
              <Link to="/contacts" className="hm-btn hm-btn-outline">
                Yêu cầu chế tác riêng
              </Link>
            </div>
          </div>
        ) : (
          <div className="hm-shop_grid">
            {products.map((prod) => (
              <ProductCard product={prod} key={prod._id} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default Shoppage;
