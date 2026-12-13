import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';
import { fetchProductDetail, submitProductReview } from '../../services/products.api';
import { formatCurrencyVND } from '../../services/api';
import { globalContext } from '../../context/globalContext';
import './productdetailpage.scss';

const ProductDetailPage = () => {
  const nav = useNavigate();
  const { id } = useParams();
  const { addToCart, ctUserID, showToast } = useContext(globalContext);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('story');
  const [reviewForm, setReviewForm] = useState({ rating: 5, role: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setProduct(null);
    setActiveImg(0);
    setQuantity(1);

    fetchProductDetail(id).then((res) => {
      if (res?.status === 200 && res.data) {
        setProduct(res.data);
        setRelated(res.relatedProducts || []);
        setSelectedVariant(res.data.variants?.[0] || 'Phiên bản Tiêu Chuẩn');
      }
    });
  }, [id]);

  const handleQty = (delta) => {
    if (!product) return;
    const next = quantity + delta;
    if (next < 1) return;
    if (next > product.warehouse) {
      showToast(`Hiện chỉ còn ${product.warehouse} sản phẩm sẵn có tại kho.`, 'error');
      return;
    }
    setQuantity(next);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, selectedVariant, quantity);
    nav('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!ctUserID) {
      showToast('Vui lòng đăng nhập tài khoản hội viên để gửi đánh giá.', 'error');
      nav('/login');
      return;
    }
    setSubmittingReview(true);
    const res = await submitProductReview(product._id, reviewForm);
    setSubmittingReview(false);
    if (res?.status === 201 && res.data) {
      setProduct(res.data);
      setReviewForm({ rating: 5, role: '', comment: '' });
      showToast(res.message);
    } else {
      showToast(res?.message || 'Không thể gửi đánh giá.', 'error');
    }
  };

  if (!product) {
    return (
      <main className="hm-pdp hm-container">
        <div className="hm-pdp_skeleton">
          <div className="hm-skeleton" style={{ height: 480 }} />
          <div>
            <div className="hm-skeleton" style={{ height: 20, width: '40%', marginBottom: 16 }} />
            <div className="hm-skeleton" style={{ height: 42, width: '85%', marginBottom: 20 }} />
            <div className="hm-skeleton" style={{ height: 32, width: '50%', marginBottom: 28 }} />
            <div className="hm-skeleton" style={{ height: 160 }} />
          </div>
        </div>
      </main>
    );
  }

  const images = Array.isArray(product.img) ? product.img : [product.img];
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  return (
    <main className="hm-pdp">
      <div className="hm-pdp_breadcrumb-bar">
        <div className="hm-container">
          <Link to="/">Trang chủ</Link> /{' '}
          <Link to={`/shop/${product.category}`}>{product.categoryName}</Link> /{' '}
          <strong>{product.title}</strong>
        </div>
      </div>

      <section className="hm-container hm-pdp_main">
        <div className="hm-pdp_gallery">
          <div className="hm-pdp_hero-img">
            <img src={images[activeImg] || images[0]} alt={product.title} />
          </div>
          {images.length > 1 && (
            <div className="hm-pdp_thumbs">
              {images.map((src, idx) => (
                <button
                  type="button"
                  key={idx}
                  className={`hm-pdp_thumb pointer ${idx === activeImg ? 'is-active' : ''}`}
                  onClick={() => setActiveImg(idx)}
                >
                  <img src={src} alt={`${product.title} góc ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="hm-pdp_info">
          <div className="hm-pdp_top-meta">
            <span className="hm-eyebrow">{product.collectionName}</span>
            <span className="hm-pdp_sku">SKU: {product.sku}</span>
          </div>

          <h1>{product.title}</h1>

          <div className="hm-pdp_rating-line">
            <span>★ {product.rating || '5.0'}</span>
            <span>({product.reviewCount || 0} đánh giá thực tế)</span>
            <span>•</span>
            <span>Thiết kế bởi <strong>{product.designer}</strong></span>
          </div>

          <div className="hm-pdp_price-box">
            <strong className="hm-pdp_price">{formatCurrencyVND(product.price)}</strong>
            {hasDiscount && (
              <span className="hm-pdp_oldprice">
                {formatCurrencyVND(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="hm-pdp_specs-grid">
            <div>
              <small>Xuất xứ chế tác</small>
              <strong>{product.origin}</strong>
            </div>
            <div>
              <small>Kích thước tiêu chuẩn</small>
              <strong>{product.dimensions}</strong>
            </div>
            <div>
              <small>Chế độ bảo hành</small>
              <strong>{product.warranty}</strong>
            </div>
            <div>
              <small>Tiến độ bàn giao</small>
              <strong>{product.leadTime}</strong>
            </div>
          </div>

          <div className="hm-pdp_material-note">
            <strong>Vật liệu tuyển chọn:</strong> {product.material}
          </div>

          {product.variants?.length > 0 && (
            <div className="hm-pdp_variants">
              <label>Lựa chọn phiên bản hoàn thiện / cấu hình:</label>
              <div className="hm-pdp_variant-list">
                {product.variants.map((v) => (
                  <button
                    type="button"
                    key={v}
                    className={`hm-pdp_variant-btn pointer ${
                      selectedVariant === v ? 'is-selected' : ''
                    }`}
                    onClick={() => setSelectedVariant(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="hm-pdp_stock">
            Tình trạng: <strong>{product.warehouse > 0 ? `Sẵn có (${product.warehouse} sản phẩm tại Showroom)` : 'Đặt chế tác riêng'}</strong>
          </div>

          <div className="hm-pdp_purchase">
            <div className="hm-pdp_qty">
              <button type="button" onClick={() => handleQty(-1)}>−</button>
              <span>{quantity}</span>
              <button type="button" onClick={() => handleQty(1)}>+</button>
            </div>

            <button
              type="button"
              className="hm-btn hm-btn-outline"
              onClick={() => addToCart(product, selectedVariant, quantity)}
            >
              Thêm vào giỏ hàng
            </button>

            <button
              type="button"
              className="hm-btn hm-btn-primary"
              onClick={handleBuyNow}
            >
              Đặt mua & Giao lắp
            </button>
          </div>

          <div className="hm-pdp_concierge">
            <span>Cần tùy chỉnh kích thước hoặc xem mẫu da/đá thực tế tại nhà?</span>
            <Link to={`/contacts?product=${encodeURIComponent(product.title)}`}>
              Đặt lịch Kiến trúc sư tư vấn riêng →
            </Link>
          </div>
        </div>
      </section>

      <section className="hm-container hm-pdp_tabs-wrap">
        <div className="hm-pdp_tab-headers">
          <button
            type="button"
            className={activeTab === 'story' ? 'is-active' : ''}
            onClick={() => setActiveTab('story')}
          >
            Câu chuyện chế tác & Điểm nhấn
          </button>
          <button
            type="button"
            className={activeTab === 'delivery' ? 'is-active' : ''}
            onClick={() => setActiveTab('delivery')}
          >
            Giao lắp White-Glove & Bảo dưỡng
          </button>
          <button
            type="button"
            className={activeTab === 'reviews' ? 'is-active' : ''}
            onClick={() => setActiveTab('reviews')}
          >
            Đánh giá khách hàng ({product.reviews?.length || 0})
          </button>
        </div>

        <div className="hm-pdp_tab-panel">
          {activeTab === 'story' && (
            <div className="hm-pdp_story">
              <p>{product.description}</p>
              {product.highlights?.length > 0 && (
                <ul>
                  {product.highlights.map((hl, i) => (
                    <li key={i}>✦ {hl}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === 'delivery' && (
            <div className="hm-pdp_story">
              <p>
                Mọi đơn hàng tại <strong>HAL MAISON</strong> đều được áp dụng tiêu chuẩn bàn giao <strong>White-Glove Concierge</strong> miễn phí toàn quốc:
              </p>
              <ul>
                <li>✦ Đội ngũ kỹ thuật viên riêng vận chuyển bằng xe thùng kín chuyên dụng chống ẩm và chống rung chấn.</li>
                <li>✦ Lắp đặt hoàn chỉnh đúng vị trí theo bản vẽ thiết kế, căn chỉnh thăng bằng và vệ sinh tinh tươm trước khi bàn giao.</li>
                <li>✦ Tặng kèm gói bảo dưỡng da thuộc Ý và đánh bóng đá cẩm thạch định kỳ tại nhà trong 24 tháng đầu tiên.</li>
              </ul>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="hm-pdp_reviews">
              <div className="hm-pdp_review-list">
                {(!product.reviews || product.reviews.length === 0) ? (
                  <p className="hm-pdp_no-rev">
                    Hãy là vị khách đầu tiên chia sẻ trải nghiệm về tuyệt tác {product.title}.
                  </p>
                ) : (
                  product.reviews.map((rev) => (
                    <div className="hm-rev-card" key={rev.id}>
                      <div className="hm-rev-card_head">
                        <div>
                          <strong>{rev.author}</strong>
                          <span>{rev.role}</span>
                        </div>
                        <div className="hm-rev-card_stars">
                          {'★'.repeat(rev.rating || 5)} • <small>{rev.date}</small>
                        </div>
                      </div>
                      <p>{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form className="hm-pdp_review-form" onSubmit={handleReviewSubmit}>
                <h4>Gửi đánh giá của quý khách</h4>
                <div className="hm-pdp_review-row">
                  <select
                    value={reviewForm.rating}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, rating: Number(e.target.value) })
                    }
                  >
                    <option value={5}>5 Sao — Tuyệt tác xuất sắc</option>
                    <option value={4}>4 Sao — Rất hài lòng</option>
                    <option value={3}>3 Sao — Khá tốt</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Không gian lắp đặt (VD: Biệt thự Thảo Điền)"
                    value={reviewForm.role}
                    onChange={(e) => setReviewForm({ ...reviewForm, role: e.target.value })}
                  />
                </div>
                <textarea
                  rows="3"
                  required
                  placeholder="Chia sẻ cảm nhận về chất liệu, độ hoàn thiện và dịch vụ giao lắp..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                />
                <button
                  type="submit"
                  className="hm-btn hm-btn-primary"
                  disabled={submittingReview}
                >
                  {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="hm-container hm-pdp_related">
          <div className="hm-section-head is-split">
            <div>
              <span className="hm-eyebrow">CURATED PAIRING</span>
              <h2>Thiết Kế Đồng Điệu Cho Không Gian Của Bạn</h2>
            </div>
            <Link to={`/shop/${product.category}`} className="hm-btn hm-btn-outline">
              Xem thêm {product.categoryName}
            </Link>
          </div>
          <div className="hm-pdp_related-grid">
            {related.map((item) => (
              <ProductCard product={item} key={item._id} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

export default ProductDetailPage;
