import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useContext } from 'react';
import { fetchProductDetail } from '../services/products.api';
import { formatCurrencyVND } from '../services/api';
import { globalContext } from '../context/globalContext';
import './componentStyle/ProductCard.scss';

const ProductCard = ({ product, id }) => {
  const nav = useNavigate();
  const { addToCart } = useContext(globalContext);
  const [item, setItem] = useState(product || null);

  useEffect(() => {
    if (product) {
      setItem(product);
      return;
    }
    if (id) {
      fetchProductDetail(id).then((res) => {
        if (res?.data) setItem(res.data);
      });
    }
  }, [product, id]);

  if (!item) {
    return (
      <article className="hm-card is-loading">
        <div className="hm-card_media hm-skeleton" />
        <div className="hm-card_body">
          <div className="hm-skeleton" style={{ height: 14, width: '45%', marginBottom: 8 }} />
          <div className="hm-skeleton" style={{ height: 22, width: '90%', marginBottom: 10 }} />
          <div className="hm-skeleton" style={{ height: 18, width: '60%' }} />
        </div>
      </article>
    );
  }

  const primaryImg = Array.isArray(item.img) ? item.img[0] : item.img;
  const secondaryImg =
    Array.isArray(item.img) && item.img.length > 1 ? item.img[1] : primaryImg;
  const hasDiscount = item.originalPrice && item.originalPrice > item.price;
  const discountPct = hasDiscount
    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
    : 0;

  const goDetail = () => {
    nav(`/productdetail/${item.category}/${item._id}`);
  };

  return (
    <article className="hm-card pointer" onClick={goDetail}>
      <div className="hm-card_media">
        <img src={primaryImg} alt={item.title} className="hm-card_img is-primary" loading="lazy" />
        <img
          src={secondaryImg}
          alt={item.title}
          className="hm-card_img is-secondary"
          loading="lazy"
        />

        <div className="hm-card_badges">
          {item.isNewArrival && <span className="hm-badge is-new">Mới 2026</span>}
          {hasDiscount && <span className="hm-badge is-sale">-{discountPct}%</span>}
        </div>

        <button
          type="button"
          className="hm-card_quickadd"
          onClick={(e) => {
            e.stopPropagation();
            addToCart(item, item.variants?.[0], 1);
          }}
        >
          + Thêm vào giỏ hàng
        </button>
      </div>

      <div className="hm-card_body">
        <div className="hm-card_meta">
          <span>{item.categoryName}</span>
          <span>•</span>
          <span>{item.origin}</span>
        </div>

        <h3 className="hm-card_title">{item.title}</h3>
        <p className="hm-card_spec">{item.dimensions}</p>

        <div className="hm-card_price-row">
          <strong className="hm-card_price">{formatCurrencyVND(item.price)}</strong>
          {hasDiscount && (
            <span className="hm-card_oldprice">
              {formatCurrencyVND(item.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
