import { useNavigate, Link } from 'react-router-dom';
import { useState, useContext, useEffect } from 'react';
import { globalContext } from '../../context/globalContext';
import { validateVoucherAPI, checkoutAPI } from '../../services/Auth.api';
import { formatCurrencyVND } from '../../services/api';
import './Checkoutpage.scss';

const Checkoutpage = () => {
  const nav = useNavigate();
  const {
    user,
    ctUserID,
    cartItems,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    showToast,
  } = useContext(globalContext);

  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: user?.phoneNumber || '',
    address: user?.address || '',
    preferredDeliveryDate: '',
    note: '',
    paymentMethod: 'cod_deposit',
    deliveryService: 'white_glove',
  });

  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        customerEmail: prev.customerEmail || user.email || '',
        customerPhone: prev.customerPhone || user.phoneNumber || '',
        address: prev.address || user.address || '',
      }));
    }
  }, [user]);

  const handleApplyVoucher = async (codeOverride) => {
    const code = (codeOverride ?? voucherInput).trim();
    if (!code) return;
    setVoucherInput(code);
    const res = await validateVoucherAPI(code, cartSubtotal);
    if (res?.status === 200 && res.data) {
      setAppliedVoucher(res.data.voucher);
      setDiscountAmount(res.data.discountAmount);
      showToast(res.message);
    } else {
      setAppliedVoucher(null);
      setDiscountAmount(0);
      showToast(res?.message || 'Mã ưu đãi không hợp lệ.', 'error');
    }
  };

  const finalTotal = Math.max(0, cartSubtotal - discountAmount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      showToast('Giỏ hàng của quý khách đang trống.', 'error');
      return;
    }

    setSubmitting(true);
    const payload = {
      ...form,
      voucherCode: appliedVoucher?.code || null,
      items: cartItems.map((item) => ({
        id: item.id,
        variant: item.variant,
        quantity: item.quantity,
      })),
    };

    const res = await checkoutAPI(payload);
    setSubmitting(false);

    if (res?.status === 201 && res.data) {
      setCompletedOrder(res.data);
      clearCart();
      showToast(res.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showToast(res?.message || 'Không thể hoàn tất đơn hàng.', 'error');
    }
  };

  if (completedOrder) {
    return (
      <main className="hm-checkout hm-container">
        <div className="hm-order-success">
          <span className="hm-eyebrow">ORDER CONFIRMED • WHITE-GLOVE CONCIERGE</span>
          <h1>Cảm Ơn Quý Khách Đã Lựa Chọn HAL MAISON</h1>
          <p>
            Đơn đặt hàng nội thất của quý khách đã được hệ thống ghi nhận. Bộ phận Điều phối Giao lắp White-Glove sẽ liên hệ xác nhận lịch trình trong vòng 30 phút.
          </p>

          <div className="hm-order-success_box">
            <div>
              <small>Mã đơn hàng</small>
              <strong>{completedOrder._id}</strong>
            </div>
            <div>
              <small>Khách hàng</small>
              <strong>{completedOrder.customerName}</strong>
            </div>
            <div>
              <small>Tổng thanh toán</small>
              <strong>{formatCurrencyVND(completedOrder.totalOrder)}</strong>
            </div>
            <div>
              <small>Địa chỉ bàn giao</small>
              <strong>{completedOrder.address}</strong>
            </div>
          </div>

          <div className="hm-order-success_actions">
            {ctUserID && (
              <button
                type="button"
                className="hm-btn hm-btn-primary"
                onClick={() => nav('/user/order')}
              >
                Theo dõi đơn hàng
              </button>
            )}
            <button
              type="button"
              className="hm-btn hm-btn-outline"
              onClick={() => nav('/shop/all')}
            >
              Tiếp tục khám phá bộ sưu tập
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="hm-checkout hm-container">
        <div className="hm-order-success">
          <h1>Giỏ Hàng Của Quý Khách Đang Trống</h1>
          <p>Hãy lựa chọn những thiết kế nội thất ưng ý trước khi tiến hành đặt lịch giao lắp.</p>
          <Link to="/shop/all" className="hm-btn hm-btn-primary">
            Khám phá sản phẩm
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="hm-checkout hm-container">
      <div className="hm-checkout_header">
        <span className="hm-eyebrow">BESPOKE CHECKOUT & DELIVERY</span>
        <h1>Xác Nhận Đơn Hàng & Lịch Giao Lắp</h1>
        {!ctUserID && (
          <p className="hm-checkout_login-hint">
            Quý khách đã có tài khoản Hội viên?{' '}
            <Link to="/login">Đăng nhập ngay</Link> để tự động điền thông tin và lưu lịch sử bảo hành điện tử.
          </p>
        )}
      </div>

      <div className="hm-checkout_grid">
        <form className="hm-checkout_form" onSubmit={handleSubmit}>
          <h3>1. Thông Tin Bàn Giao & Lắp Đặt</h3>
          <div className="hm-form-grid">
            <div className="hm-field is-full">
              <label htmlFor="customerName">Họ và tên chủ nhân / người nhận *</label>
              <input
                id="customerName"
                type="text"
                required
                placeholder="Nguyễn Hoàng Minh"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
            </div>

            <div className="hm-field">
              <label htmlFor="customerPhone">Số điện thoại liên hệ *</label>
              <input
                id="customerPhone"
                type="tel"
                required
                placeholder="0909 123 456"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              />
            </div>

            <div className="hm-field">
              <label htmlFor="customerEmail">Email nhận chứng nhận bảo hành *</label>
              <input
                id="customerEmail"
                type="email"
                required
                placeholder="hoangminh@gmail.com"
                value={form.customerEmail}
                onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
              />
            </div>

            <div className="hm-field is-full">
              <label htmlFor="address">Địa chỉ Biệt thự / Penthouse / Căn hộ giao lắp *</label>
              <input
                id="address"
                type="text"
                required
                placeholder="Số nhà, Khu đô thị, Phường/Quận, Tỉnh/Thành phố"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <div className="hm-field">
              <label htmlFor="preferredDate">Ngày mong muốn giao lắp (Tùy chọn)</label>
              <input
                id="preferredDate"
                type="date"
                value={form.preferredDeliveryDate}
                onChange={(e) =>
                  setForm({ ...form, preferredDeliveryDate: e.target.value })
                }
              />
            </div>

            <div className="hm-field">
              <label htmlFor="deliveryService">Tiêu chuẩn bàn giao</label>
              <select
                id="deliveryService"
                value={form.deliveryService}
                onChange={(e) => setForm({ ...form, deliveryService: e.target.value })}
              >
                <option value="white_glove">
                  White-Glove Concierge (Miễn phí giao & lắp đặt tận phòng)
                </option>
                <option value="showroom_pickup">
                  Nhận trực tiếp tại Flagship Showroom
                </option>
              </select>
            </div>

            <div className="hm-field is-full">
              <label htmlFor="note">Ghi chú cho đội ngũ kỹ thuật (Thang máy hàng, tầng lắp đặt...)</label>
              <textarea
                id="note"
                rows="3"
                placeholder="VD: Đăng ký sảnh thang hàng B2 trước 1 tiếng, lắp tại phòng khách thông tầng..."
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </div>
          </div>

          <h3>2. Phương Thức Thanh Toán</h3>
          <div className="hm-pay-options">
            <label
              className={`hm-pay-card pointer ${
                form.paymentMethod === 'cod_deposit' ? 'is-selected' : ''
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={form.paymentMethod === 'cod_deposit'}
                onChange={() => setForm({ ...form, paymentMethod: 'cod_deposit' })}
              />
              <div>
                <strong>Thanh toán khi nghiệm thu lắp đặt hoàn tất (COD VIP)</strong>
                <p>Kiểm tra chất lượng da, vân gỗ & hoàn thiện tại nhà trước khi thanh toán.</p>
              </div>
            </label>

            <label
              className={`hm-pay-card pointer ${
                form.paymentMethod === 'bank_transfer' ? 'is-selected' : ''
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={form.paymentMethod === 'bank_transfer'}
                onChange={() => setForm({ ...form, paymentMethod: 'bank_transfer' })}
              />
              <div>
                <strong>Chuyển khoản Ngân hàng Doanh nghiệp / Ủy nhiệm chi</strong>
                <p>Hỗ trợ xuất hóa đơn GTGT (VAT) đầy đủ cho cá nhân và doanh nghiệp.</p>
              </div>
            </label>

            <label
              className={`hm-pay-card pointer ${
                form.paymentMethod === 'vnpay_qr' ? 'is-selected' : ''
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={form.paymentMethod === 'vnpay_qr'}
                onChange={() => setForm({ ...form, paymentMethod: 'vnpay_qr' })}
              />
              <div>
                <strong>Thanh toán thẻ Quốc tế / Cổng VNPay & MoMo</strong>
                <p>Hỗ trợ trả góp 0% lãi suất qua thẻ tín dụng đặc quyền các ngân hàng đối tác.</p>
              </div>
            </label>
          </div>

          <div className="hm-checkout_submit-row">
            <Link to="/shop/all" className="hm-btn hm-btn-outline">
              ← Chọn thêm sản phẩm
            </Link>
            <button type="submit" className="hm-btn hm-btn-primary" disabled={submitting}>
              {submitting ? 'Đang xử lý đơn hàng...' : 'Xác nhận đặt hàng'}
            </button>
          </div>
        </form>

        <aside className="hm-checkout_summary">
          <h3>Tóm Tắt Tuyệt Tác Đã Chọn</h3>
          <div className="hm-summary-items">
            {cartItems.map((item, idx) => (
              <div className="hm-summary-item" key={`${item.id}-${item.variant}`}>
                <img src={item.img} alt={item.title} />
                <div className="hm-summary-item_info">
                  <strong>{item.title}</strong>
                  <span>{item.variant}</span>
                  <div className="hm-summary-item_ctrl">
                    <div className="hm-qty-box">
                      <button type="button" onClick={() => updateCartQuantity(idx, -1)}>
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateCartQuantity(idx, 1)}>
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="hm-summary-item_del pointer"
                      onClick={() => removeFromCart(idx)}
                    >
                      Xóa
                    </button>
                  </div>
                </div>
                <div className="hm-summary-item_price">
                  {formatCurrencyVND(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="hm-voucher-box">
            <label>Mã đặc quyền VIP</label>
            <div className="hm-voucher-box_row">
              <input
                type="text"
                placeholder="Nhập mã (VD: HALVIP10)"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
              />
              <button
                type="button"
                className="hm-btn hm-btn-bronze"
                onClick={() => handleApplyVoucher()}
              >
                Áp dụng
              </button>
            </div>
            <div className="hm-voucher-chips">
              <button type="button" onClick={() => handleApplyVoucher('HALVIP10')}>
                Dùng mã HALVIP10 (-10%)
              </button>
              <button type="button" onClick={() => handleApplyVoucher('MAISON5M')}>
                Dùng mã MAISON5M (-5Tr)
              </button>
            </div>
          </div>

          <div className="hm-summary-totals">
            <div>
              <span>Tạm tính ({cartItems.reduce((a, b) => a + b.quantity, 0)} sản phẩm)</span>
              <strong>{formatCurrencyVND(cartSubtotal)}</strong>
            </div>
            <div>
              <span>Vận chuyển & Lắp đặt White-Glove</span>
              <strong className="is-free">Miễn phí</strong>
            </div>
            {discountAmount > 0 && (
              <div className="is-discount">
                <span>Ưu đãi ({appliedVoucher?.code})</span>
                <strong>−{formatCurrencyVND(discountAmount)}</strong>
              </div>
            )}
            <div className="is-grand">
              <span>Tổng thanh toán</span>
              <strong>{formatCurrencyVND(finalTotal)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default Checkoutpage;
