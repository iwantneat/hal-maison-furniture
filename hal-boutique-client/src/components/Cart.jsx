import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { globalContext } from '../context/globalContext';
import { formatCurrencyVND } from '../services/api';
import './componentStyle/Cart.scss';

const Cart = ({ setCartControl }) => {
  const nav = useNavigate();
  const { cartItems, cartSubtotal, updateCartQuantity, removeFromCart } =
    useContext(globalContext);

  const handleClose = () => setCartControl(false);

  return (
    <section className="hm-drawer">
      <div className="hm-drawer_backdrop pointer" onClick={handleClose} />
      <div className="hm-drawer_panel">
        <div className="hm-drawer_header">
          <div>
            <span className="hm-eyebrow">PRIVATE SELECTION</span>
            <h3>Giỏ Hàng Nội Thất ({cartItems.length})</h3>
          </div>
          <button type="button" className="hm-drawer_close pointer" onClick={handleClose}>
            ✕
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="hm-drawer_empty">
            <p>Giỏ hàng của quý khách hiện chưa có sản phẩm nào.</p>
            <button
              type="button"
              className="hm-btn hm-btn-primary"
              onClick={() => {
                handleClose();
                nav('/shop/all');
              }}
            >
              Khám phá bộ sưu tập
            </button>
          </div>
        ) : (
          <>
            <div className="hm-drawer_body">
              {cartItems.map((item, index) => (
                <div className="hm-cart-item" key={`${item.id}-${item.variant}`}>
                  <img
                    src={item.img}
                    alt={item.title}
                    className="hm-cart-item_img pointer"
                    onClick={() => {
                      handleClose();
                      nav(`/productdetail/${item.category}/${item.id}`);
                    }}
                  />
                  <div className="hm-cart-item_info">
                    <div className="hm-cart-item_top">
                      <h4>{item.title}</h4>
                      <button
                        type="button"
                        className="hm-cart-item_remove pointer"
                        onClick={() => removeFromCart(index)}
                        title="Xóa sản phẩm"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="hm-cart-item_variant">Phiên bản: {item.variant}</p>
                    <div className="hm-cart-item_bottom">
                      <div className="hm-qty-box">
                        <button type="button" onClick={() => updateCartQuantity(index, -1)}>
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => updateCartQuantity(index, 1)}>
                          +
                        </button>
                      </div>
                      <strong className="hm-cart-item_price">
                        {formatCurrencyVND(item.price * item.quantity)}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hm-drawer_footer">
              <div className="hm-drawer_perk">
                ✓ Miễn phí vận chuyển & lắp đặt White-Glove tận phòng
              </div>
              <div className="hm-drawer_total">
                <span>Tạm tính</span>
                <strong>{formatCurrencyVND(cartSubtotal)}</strong>
              </div>
              <div className="hm-drawer_actions">
                <button
                  type="button"
                  className="hm-btn hm-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    handleClose();
                    nav('/checkout');
                  }}
                >
                  Tiến hành đặt hàng & giao lắp
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Cart;
