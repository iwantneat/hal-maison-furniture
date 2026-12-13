import { useState } from 'react';
import { formatCurrencyVND } from '../../services/api';

const OrderDetailModal = ({ order, onClose, onUpdateOrder }) => {
  const [orderStatus, setOrderStatus] = useState(order.orderStatus || 'pending');
  const [paymentStatus, setPaymentStatus] = useState(
    order.paymentStatus || (order.orderStatus === 'completed' ? 'paid_full' : 'deposit_pending')
  );
  const [deliveryDate, setDeliveryDate] = useState(order.deliveryDate || '');
  const [adminNote, setAdminNote] = useState(order.adminNote || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onUpdateOrder(order._id, {
      orderStatus,
      paymentStatus,
      deliveryDate,
      adminNote,
    });
    setSaving(false);
  };

  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <div
        className="adm-modal adm-modal-wide adm-printable-order"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="adm-modal_header">
          <div>
            <span className="hm-eyebrow">PHIẾU ĐIỀU PHỐI WHITE-GLOVE & BẢO HÀNH 10 NĂM</span>
            <h2>Đơn Hàng {order._id}</h2>
          </div>
          <div style={{ display: 'flex', gap: 10 }} className="no-print">
            <button
              type="button"
              className="hm-btn hm-btn-outline"
              onClick={() => window.print()}
            >
              🖨 In Phiếu Bàn Giao & Bảo Hành
            </button>
            <button type="button" className="adm-close-btn pointer" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>

        <div className="adm-modal_body">
          <div className="adm-order-meta-grid">
            <div className="adm-meta-card">
              <small>Chủ nhân / Người nhận</small>
              <strong>{order.customerName}</strong>
              <span>SĐT: {order.customerPhone || '—'}</span>
              <span>Email: {order.customerEmail || '—'}</span>
            </div>

            <div className="adm-meta-card">
              <small>Địa chỉ Giao & Lắp đặt</small>
              <strong>{order.address}</strong>
              <span>Ghi chú khách: {order.note || 'Không có ghi chú riêng'}</span>
            </div>

            <div className="adm-meta-card">
              <small>Thông tin Thanh toán</small>
              <strong>Tổng thanh toán: {formatCurrencyVND(order.totalOrder)}</strong>
              <span>Phương thức: {order.paymentMethod}</span>
              {order.voucherCode && (
                <span>
                  Mã VIP: {order.voucherCode} (−{formatCurrencyVND(order.discountAmount)})
                </span>
              )}
            </div>
          </div>

          <div className="adm-section">
            <h3>Danh Mục Tuyệt Tác Nội Thất Bàn Giao</h3>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Phiên bản chế tác</th>
                    <th>Đơn giá</th>
                    <th>SL</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items || []).map((it, i) => (
                    <tr key={i}>
                      <td>
                        <div className="adm-prod-cell">
                          <img src={it.img} alt={it.title} />
                          <div>
                            <strong>{it.title}</strong>
                            <span>SKU: {it.sku || it.id}</span>
                          </div>
                        </div>
                      </td>
                      <td>{it.variant}</td>
                      <td>{formatCurrencyVND(it.price)}</td>
                      <td>×{it.quantity}</td>
                      <td>
                        <strong>
                          {formatCurrencyVND(it.subtotal || it.price * it.quantity)}
                        </strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form className="adm-section no-print" onSubmit={handleSave}>
            <h3>Điều Phối Trạng Thái, Đặt Cọc & Lịch Giao Kỹ Thuật</h3>
            <div className="hm-form-grid" style={{ marginBottom: 16 }}>
              <div className="hm-field">
                <label>Trạng thái vận hành đơn hàng</label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                >
                  <option value="pending">Chờ xác nhận</option>
                  <option value="confirmed">Đã xác nhận & Chuẩn bị kho</option>
                  <option value="delivering">Đang giao lắp White-Glove</option>
                  <option value="completed">Đã nghiệm thu & Kích hoạt bảo hành</option>
                  <option value="cancelled">Hủy đơn (Hoàn trả tồn kho)</option>
                </select>
              </div>

              <div className="hm-field">
                <label>Tiến độ thanh toán / Đặt cọc</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                >
                  <option value="deposit_pending">Chờ đặt cọc / COD nghiệm thu</option>
                  <option value="deposit_30">Đã nhận cọc 30% giữ hàng</option>
                  <option value="paid_full">Đã thanh toán đủ 100%</option>
                  <option value="refunded">Đã hoàn tiền</option>
                </select>
              </div>

              <div className="hm-field">
                <label>Ngày bàn giao thực tế / dự kiến</label>
                <input
                  type="text"
                  placeholder="VD: 18/12/2026 - Khung 09:00"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>

              <div className="hm-field">
                <label>Ghi chú nội bộ đội giao lắp</label>
                <input
                  type="text"
                  placeholder="VD: Xe tải 2.5 tấn + 3 kỹ thuật viên đá/da"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                />
              </div>
            </div>

            <div className="adm-modal_footer">
              <button type="button" className="hm-btn hm-btn-outline" onClick={onClose}>
                Đóng
              </button>
              <button type="submit" className="hm-btn hm-btn-primary" disabled={saving}>
                {saving ? 'Đang lưu...' : 'Cập nhật điều phối đơn hàng'}
              </button>
            </div>
          </form>

          <div className="adm-warranty-footer">
            <p>
              <strong>CHỨNG NHẬN BẢO HÀNH CHÍNH HÃNG HAL MAISON:</strong> Khung kết cấu gỗ tự nhiên bảo hành 10 năm, bề mặt da thuộc Ý & đá cẩm thạch bảo hành 5 năm kể từ ngày nghiệm thu bàn giao.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;
