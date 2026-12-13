import { useState, useContext, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import OrderItem from './OrderItem';
import { globalContext } from '../../context/globalContext';
import {
  getInfor,
  updateInfor,
  changePasswordAPI,
  getOrdersAPI,
  cancelOrderAPI,
} from '../../services/Auth.api';
import { formatCurrencyVND } from '../../services/api';
import './userpage.scss';

const STATUS_MAP = {
  pending: { label: 'Chờ xác nhận lịch giao', cls: 'is-pending' },
  confirmed: { label: 'Đã xác nhận & Chuẩn bị kho', cls: 'is-confirmed' },
  delivering: { label: 'Đang vận chuyển White-Glove', cls: 'is-confirmed' },
  completed: { label: 'Đã bàn giao & Bảo hành kích hoạt', cls: 'is-completed' },
  cancelled: { label: 'Đã hủy đơn', cls: 'is-cancelled' },
  cancled: { label: 'Đã hủy đơn', cls: 'is-cancelled' },
};

const UserPage = () => {
  const nav = useNavigate();
  const { feature = 'profile' } = useParams();
  const {
    user,
    setUser,
    ctUserID,
    logoutSession,
    addToCart,
    showToast,
  } = useContext(globalContext);

  const [userData, setUserData] = useState(user || {});
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    if (!ctUserID) {
      nav('/login');
      return;
    }
    if (feature === 'admin') {
      nav('/admin', { replace: true });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (feature === 'profile' || feature === 'password') {
      setLoading(true);
      getInfor().then((res) => {
        setLoading(false);
        if (res?.status === 200 && res.data) {
          setUserData(res.data);
          setUser(res.data);
        }
      });
    } else if (feature === 'order') {
      setLoading(true);
      getOrdersAPI(false).then((res) => {
        setLoading(false);
        if (res?.status === 200) setOrders(res.data || []);
      });
    }
  }, [feature, ctUserID, nav, setUser]);

  const handleAvatarUpload = (file) => {
    if (!file) return;
    if (file.size > 1024 * 1024) {
      showToast('Vui lòng chọn ảnh đại diện nhỏ hơn 1MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setUserData((prev) => ({ ...prev, avatar: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await updateInfor(userData);
    if (res?.status === 200 && res.data) {
      setUser(res.data);
      localStorage.setItem('hal_user', JSON.stringify(res.data));
      showToast(res.message);
    } else {
      showToast(res?.message || 'Không thể cập nhật hồ sơ.', 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const res = await changePasswordAPI(pwForm);
    if (res?.status === 200) {
      setPwForm({ currentPassword: '', newPassword: '' });
      showToast(res.message);
    } else {
      showToast(res?.message || 'Đổi mật khẩu thất bại.', 'error');
    }
  };

  const handleCancelOrder = async (orderId) => {
    const res = await cancelOrderAPI(orderId);
    if (res?.status === 200) {
      showToast(res.message);
      const refreshed = await getOrdersAPI(false);
      setOrders(refreshed?.data || []);
    } else {
      showToast(res?.message || 'Không thể hủy đơn hàng.', 'error');
    }
  };

  const handleReBuy = (order) => {
    (order.items || []).forEach((it) => {
      addToCart(
        {
          _id: it.id,
          sku: it.sku,
          category: it.category,
          title: it.title,
          img: [it.img],
          price: it.price,
          warehouse: 10,
          variants: [it.variant],
        },
        it.variant,
        it.quantity
      );
    });
    nav('/checkout');
  };

  return (
    <main className="hm-user hm-container">
      <aside className="hm-user_sidebar">
        <div className="hm-user_card">
          <div className="hm-user_avatar">
            {userData?.avatar ? (
              <img src={userData.avatar} alt={userData.name} />
            ) : (
              <span>{(userData?.name || userData?.username || 'H')[0].toUpperCase()}</span>
            )}
          </div>
          <strong>{userData?.name || userData?.username}</strong>
          <small>{userData?.membershipTier || 'Maison Member'}</small>
        </div>

        <nav className="hm-user_nav">
          <button
            type="button"
            className={feature === 'profile' ? 'is-active' : ''}
            onClick={() => nav('/user/profile')}
          >
            Hồ sơ hội viên
          </button>
          <button
            type="button"
            className={feature === 'order' ? 'is-active' : ''}
            onClick={() => nav('/user/order')}
          >
            Đơn hàng & Bảo hành
          </button>
          <button
            type="button"
            className={feature === 'password' ? 'is-active' : ''}
            onClick={() => nav('/user/password')}
          >
            Bảo mật & Mật khẩu
          </button>
          {user?.role === 'admin' && (
            <button type="button" onClick={() => nav('/admin')}>
              ✦ Quản trị Atelier (Admin) ↗
            </button>
          )}
          <button
            type="button"
            className="is-logout"
            onClick={() => {
              logoutSession();
              nav('/');
            }}
          >
            Đăng xuất
          </button>
        </nav>
      </aside>

      <section className="hm-user_board">
        {loading && <p className="hm-user_loading">Đang đồng bộ dữ liệu...</p>}

        {!loading && feature === 'profile' && (
          <div className="hm-panel">
            <span className="hm-eyebrow">MEMBER PROFILE</span>
            <h2>Thông Tin Hội Viên HAL MAISON</h2>

            <form className="hm-profile-form" onSubmit={handleSaveProfile}>
              <div className="hm-form-grid">
                <div className="hm-field">
                  <label>Tên đăng nhập</label>
                  <input type="text" value={userData?.username || ''} disabled />
                </div>

                <div className="hm-field">
                  <label htmlFor="u-name">Họ và tên</label>
                  <input
                    id="u-name"
                    type="text"
                    value={userData?.name || ''}
                    onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                  />
                </div>

                <div className="hm-field">
                  <label htmlFor="u-email">Email</label>
                  <input
                    id="u-email"
                    type="email"
                    value={userData?.email || ''}
                    onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                  />
                </div>

                <div className="hm-field">
                  <label htmlFor="u-phone">Số điện thoại</label>
                  <input
                    id="u-phone"
                    type="tel"
                    value={userData?.phoneNumber || ''}
                    onChange={(e) => setUserData({ ...userData, phoneNumber: e.target.value })}
                  />
                </div>

                <div className="hm-field">
                  <label htmlFor="u-dob">Ngày sinh</label>
                  <input
                    id="u-dob"
                    type="date"
                    value={userData?.birthday || ''}
                    onChange={(e) => setUserData({ ...userData, birthday: e.target.value })}
                  />
                </div>

                <div className="hm-field">
                  <label htmlFor="u-avt">Ảnh đại diện (JPEG/PNG &lt; 1MB)</label>
                  <input
                    id="u-avt"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                  />
                </div>

                <div className="hm-field is-full">
                  <label htmlFor="u-addr">Địa chỉ Biệt thự / Căn hộ bàn giao</label>
                  <input
                    id="u-addr"
                    type="text"
                    value={userData?.address || ''}
                    onChange={(e) => setUserData({ ...userData, address: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" className="hm-btn hm-btn-primary">
                Lưu cập nhật hồ sơ
              </button>
            </form>
          </div>
        )}

        {!loading && feature === 'password' && (
          <div className="hm-panel">
            <span className="hm-eyebrow">SECURITY</span>
            <h2>Đổi Mật Khẩu Tài Khoản</h2>
            <form className="hm-pw-form" onSubmit={handleChangePassword}>
              <div className="hm-field">
                <label htmlFor="cur-pw">Mật khẩu hiện tại *</label>
                <input
                  id="cur-pw"
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                />
              </div>
              <div className="hm-field">
                <label htmlFor="new-pw">Mật khẩu mới (tối thiểu 6 ký tự) *</label>
                <input
                  id="new-pw"
                  type="password"
                  required
                  minLength={6}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                />
              </div>
              <button type="submit" className="hm-btn hm-btn-primary">
                Cập nhật mật khẩu
              </button>
            </form>
          </div>
        )}

        {!loading && feature === 'order' && (
          <div className="hm-panel">
            <span className="hm-eyebrow">BESPOKE ORDERS & WARRANTY</span>
            <h2>Lịch Sử Đơn Hàng Nội Thất ({orders.length})</h2>

            {orders.length === 0 ? (
              <div className="hm-empty-orders">
                <p>Quý khách chưa có đơn đặt hàng nào.</p>
                <button
                  type="button"
                  className="hm-btn hm-btn-primary"
                  onClick={() => nav('/shop/all')}
                >
                  Khám phá bộ sưu tập
                </button>
              </div>
            ) : (
              <div className="hm-orders-list">
                {orders.map((order) => {
                  const st = STATUS_MAP[order.orderStatus] || STATUS_MAP.pending;
                  return (
                    <div className="hm-order-card" key={order._id}>
                      <div className="hm-order-card_head">
                        <div>
                          <strong>Mã đơn: {order._id}</strong>
                          <span>Ngày đặt: {order.orderDay} • Giao tới: {order.address}</span>
                        </div>
                        <span className={`hm-status-badge ${st.cls}`}>{st.label}</span>
                      </div>

                      <div className="hm-order-card_items">
                        {(order.items || order.orderList || []).map((it, idx) => (
                          <OrderItem item={it} key={idx} />
                        ))}
                      </div>

                      <div className="hm-order-card_foot">
                        <div className="hm-order-card_total">
                          {order.discountAmount > 0 && (
                            <small>Đã ưu đãi: −{formatCurrencyVND(order.discountAmount)}</small>
                          )}
                          <strong>
                            Tổng cộng:{' '}
                            {formatCurrencyVND(order.totalOrder ?? order.totalOder ?? 0)}
                          </strong>
                        </div>

                        <div className="hm-order-card_btns">
                          {order.orderStatus === 'pending' ? (
                            <button
                              type="button"
                              className="hm-btn hm-btn-outline"
                              onClick={() => handleCancelOrder(order._id)}
                            >
                              Hủy đơn hàng
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="hm-btn hm-btn-primary"
                              onClick={() => handleReBuy(order)}
                            >
                              Đặt mua lại
                            </button>
                          )}
                          <button
                            type="button"
                            className="hm-btn hm-btn-outline"
                            onClick={() => nav('/contacts')}
                          >
                            Yêu cầu bảo dưỡng
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
};

export default UserPage;
