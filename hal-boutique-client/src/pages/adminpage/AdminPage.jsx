import { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { globalContext } from '../../context/globalContext';
import { formatCurrencyVND } from '../../services/api';
import { fetchProducts, fetchArticles } from '../../services/products.api';
import { getOrdersAPI } from '../../services/Auth.api';
import {
  fetchAdminAnalytics,
  uploadProductImagesAPI,
  readFileAsDataURL,
  createProductAPI,
  updateProductAPI,
  deleteProductAPI,
  updateOrderAdminAPI,
  fetchConsultationsAPI,
  updateConsultationAPI,
  deleteConsultationAPI,
  fetchVouchersAdminAPI,
  createVoucherAdminAPI,
  updateVoucherAdminAPI,
  deleteVoucherAdminAPI,
  fetchUsersAdminAPI,
  updateUserAdminAPI,
  createArticleAdminAPI,
  deleteArticleAdminAPI,
} from '../../services/admin.api';

import ProductFormModal from './ProductFormModal';
import OrderDetailModal from './OrderDetailModal';
import './adminpage.scss';

const ARCHITECTS = [
  'Chưa phân công',
  'KTS. Lorenzo Bellini (Creative Director)',
  'KTS. Trần Minh Quân (Biệt thự & Penthouse)',
  'KTS. Lê Hoàng Yến (Interior Styling)',
  'KTS. Nguyễn Bảo Ngọc (Bespoke Lighting)',
];

const CONSULT_STAGES = [
  { id: 'new', label: 'Mới tiếp nhận', cls: 'is-pending' },
  { id: 'contacted', label: 'Đã gọi xác nhận', cls: 'is-confirmed' },
  { id: 'designing', label: 'Đang dựng 3D & Báo giá', cls: 'is-confirmed' },
  { id: 'converted', label: 'Đã chốt dự án', cls: 'is-completed' },
  { id: 'closed', label: 'Đã đóng / Tạm hoãn', cls: 'is-cancelled' },
];

const ORDER_STATUS_LABELS = {
  pending: { label: 'Chờ xác nhận', cls: 'is-pending' },
  confirmed: { label: 'Đã xác nhận', cls: 'is-confirmed' },
  delivering: { label: 'Đang giao White-Glove', cls: 'is-confirmed' },
  completed: { label: 'Hoàn tất & Bảo hành', cls: 'is-completed' },
  cancelled: { label: 'Đã hủy', cls: 'is-cancelled' },
  cancled: { label: 'Đã hủy', cls: 'is-cancelled' },
};

const PAYMENT_LABELS = {
  deposit_pending: 'Chờ cọc / COD',
  deposit_30: 'Đã cọc 30%',
  paid_full: 'Đã thanh toán 100%',
  refunded: 'Đã hoàn tiền',
};

const AdminPage = () => {
  const nav = useNavigate();
  const { user, ctUserID, logoutSession, showToast } = useContext(globalContext);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [members, setMembers] = useState([]);
  const [articles, setArticles] = useState([]);

  // Product filters & modal
  const [prodSearch, setProdSearch] = useState('');
  const [prodRoomFilter, setProdRoomFilter] = useState('all');
  const [prodStockOnly, setProdStockOnly] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Order filters & modal
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [inspectingOrder, setInspectingOrder] = useState(null);

  // Consultation filter & inline notes
  const [consultFilter, setConsultFilter] = useState('all');
  const [consultNotesDraft, setConsultNotesDraft] = useState({});

  // New Voucher form
  const [voucherForm, setVoucherForm] = useState({
    code: '',
    description: '',
    discountType: 'percent',
    value: 10,
    maxDiscount: 15000000,
    minOrder: 20000000,
  });

  // New Journal Article form + cover image upload
  const [articleForm, setArticleForm] = useState({
    title: '',
    category: 'Xu Hướng Kiến Trúc',
    readTime: '5 phút đọc',
    img: '/images/furniture/hero-living.jpg',
    excerpt: '',
    content: '',
  });
  const [uploadingArticleImg, setUploadingArticleImg] = useState(false);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    const [anaRes, prodRes, ordRes, consRes, vouRes, usrRes, artRes] =
      await Promise.all([
        fetchAdminAnalytics(),
        fetchProducts({}),
        getOrdersAPI(true),
        fetchConsultationsAPI(),
        fetchVouchersAdminAPI(),
        fetchUsersAdminAPI(),
        fetchArticles(),
      ]);

    if (anaRes?.status === 200) setAnalytics(anaRes.data);
    setProducts(prodRes?.data || []);
    setOrders(ordRes?.data || []);
    setConsultations(consRes?.data || []);
    setVouchers(vouRes?.data || []);
    setMembers(usrRes?.data || []);
    setArticles(artRes?.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!ctUserID) {
      nav('/login');
      return;
    }
    if (user && user.role !== 'admin') {
      showToast('Chỉ tài khoản Quản trị viên HAL MAISON mới được phép truy cập.', 'error');
      nav('/');
      return;
    }
    refreshAll();
  }, [ctUserID, user, nav, showToast, refreshAll]);

  // Product handlers
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (payload) => {
    const res = editingProduct?._id
      ? await updateProductAPI(editingProduct._id, payload)
      : await createProductAPI(payload);

    if (res?.status === 200 || res?.status === 201) {
      showToast(res.message);
      setProductModalOpen(false);
      setEditingProduct(null);
      refreshAll();
    } else {
      showToast(res?.message || 'Không thể lưu sản phẩm.', 'error');
    }
  };

  const handleQuickToggleProduct = async (prod, field) => {
    const res = await updateProductAPI(prod._id, {
      [field]: !prod[field],
    });
    if (res?.status === 200) {
      showToast(`Đã cập nhật "${prod.title}".`);
      refreshAll();
    }
  };

  const handleQuickRestock = async (prod, delta) => {
    const nextStock = Math.max(0, (Number(prod.warehouse) || 0) + delta);
    const res = await updateProductAPI(prod._id, { warehouse: nextStock });
    if (res?.status === 200) {
      showToast(`Tồn kho "${prod.title}" → ${nextStock} sản phẩm.`);
      refreshAll();
    }
  };

  const handleDeleteProduct = async (prod) => {
    if (!window.confirm(`Xác nhận xóa sản phẩm "${prod.title}" khỏi danh mục?`)) return;
    const res = await deleteProductAPI(prod._id);
    if (res?.status === 200) {
      showToast(res.message);
      refreshAll();
    }
  };

  // Order handlers
  const handleUpdateOrder = async (orderId, payload) => {
    const res = await updateOrderAdminAPI(orderId, payload);
    if (res?.status === 200) {
      showToast(res.message);
      if (inspectingOrder?._id === orderId) {
        setInspectingOrder(res.data);
      }
      refreshAll();
    } else {
      showToast(res?.message || 'Lỗi cập nhật đơn hàng.', 'error');
    }
  };

  const exportOrdersCSV = () => {
    const header = ['MaDon', 'NgayDat', 'KhachHang', 'SoDienThoai', 'DiaChi', 'TrangThai', 'TongTienVND'];
    const rows = orders.map((o) => [
      o._id,
      o.orderDay,
      `"${(o.customerName || '').replace(/"/g, '""')}"`,
      o.customerPhone || '',
      `"${(o.address || '').replace(/"/g, '""')}"`,
      o.orderStatus,
      o.totalOrder ?? 0,
    ]);
    const csvContent =
      '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hal-maison-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất báo cáo đơn hàng ra tệp CSV.');
  };

  // Consultation CRM handlers
  const handleUpdateConsult = async (id, patch) => {
    const res = await updateConsultationAPI(id, patch);
    if (res?.status === 200) {
      showToast(res.message);
      refreshAll();
    }
  };

  const handleDeleteConsult = async (id) => {
    const res = await deleteConsultationAPI(id);
    if (res?.status === 200) {
      showToast(res.message);
      refreshAll();
    }
  };

  // Voucher handlers
  const handleCreateVoucher = async (e) => {
    e.preventDefault();
    const res = await createVoucherAdminAPI(voucherForm);
    if (res?.status === 201) {
      showToast(res.message);
      setVoucherForm({
        code: '',
        description: '',
        discountType: 'percent',
        value: 10,
        maxDiscount: 15000000,
        minOrder: 20000000,
      });
      refreshAll();
    } else {
      showToast(res?.message || 'Không thể tạo mã ưu đãi.', 'error');
    }
  };

  const handleToggleVoucher = async (voucher) => {
    const res = await updateVoucherAdminAPI(voucher.code, {
      isActive: voucher.isActive === false,
    });
    if (res?.status === 200) {
      showToast(res.message);
      refreshAll();
    }
  };

  const handleDeleteVoucher = async (code) => {
    const res = await deleteVoucherAdminAPI(code);
    if (res?.status === 200) {
      showToast(res.message);
      refreshAll();
    }
  };

  // Member tier update
  const handleUpdateMemberTier = async (memberId, membershipTier) => {
    const res = await updateUserAdminAPI(memberId, { membershipTier });
    if (res?.status === 200) {
      showToast(res.message);
      refreshAll();
    }
  };

  // Journal article cover upload & create
  const handleUploadArticleCover = async (file) => {
    if (!file) return;
    try {
      setUploadingArticleImg(true);
      const item = await readFileAsDataURL(file);
      const res = await uploadProductImagesAPI([item]);
      setUploadingArticleImg(false);
      if (res?.status === 201 && res.urls?.[0]) {
        setArticleForm((prev) => ({ ...prev, img: res.urls[0] }));
        showToast('Đã tải lên ảnh bìa bài viết.');
      }
    } catch {
      setUploadingArticleImg(false);
      showToast('Không thể tải ảnh bìa.', 'error');
    }
  };

  const handleCreateArticle = async (e) => {
    e.preventDefault();
    const res = await createArticleAdminAPI(articleForm);
    if (res?.status === 201) {
      showToast(res.message);
      setArticleForm({
        title: '',
        category: 'Xu Hướng Kiến Trúc',
        readTime: '5 phút đọc',
        img: '/images/furniture/hero-living.jpg',
        excerpt: '',
        content: '',
      });
      refreshAll();
    }
  };

  const handleDeleteArticle = async (id) => {
    const res = await deleteArticleAdminAPI(id);
    if (res?.status === 200) {
      showToast(res.message);
      refreshAll();
    }
  };

  // Filtered lists
  const filteredProducts = products.filter((p) => {
    if (prodRoomFilter !== 'all' && p.category !== prodRoomFilter) return false;
    if (prodStockOnly && Number(p.warehouse) > 5) return false;
    if (prodSearch.trim()) {
      const kw = prodSearch.toLowerCase();
      return (
        p.title.toLowerCase().includes(kw) ||
        (p.sku || '').toLowerCase().includes(kw) ||
        (p.material || '').toLowerCase().includes(kw)
      );
    }
    return true;
  });

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'all' && o.orderStatus !== orderStatusFilter) return false;
    if (orderSearch.trim()) {
      const kw = orderSearch.toLowerCase();
      return (
        o._id.toLowerCase().includes(kw) ||
        (o.customerName || '').toLowerCase().includes(kw) ||
        (o.customerPhone || '').toLowerCase().includes(kw)
      );
    }
    return true;
  });

  const filteredConsults = consultations.filter((c) => {
    if (consultFilter === 'all') return true;
    return (c.status || 'new') === consultFilter;
  });

  const kpis = analytics?.kpis || {};
  const maxCatRevenue = Math.max(
    1,
    ...(analytics?.categoryStats || []).map((c) => c.revenue || 0)
  );

  return (
    <div className="adm-shell">
      {/* LEFT DARK SIDEBAR */}
      <aside className="adm-sidebar">
        <div className="adm-sidebar_brand">
          <span className="adm-sidebar_crest">HM</span>
          <div>
            <strong>HAL MAISON</strong>
            <small>ATELIER MANAGEMENT</small>
          </div>
        </div>

        <nav className="adm-sidebar_nav">
          <button
            type="button"
            className={activeTab === 'dashboard' ? 'is-active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            <span>📊 Tổng quan & Doanh thu</span>
          </button>

          <button
            type="button"
            className={activeTab === 'products' ? 'is-active' : ''}
            onClick={() => setActiveTab('products')}
          >
            <span>🛋 Sản phẩm & Tải ảnh</span>
            <em className="adm-pill-count">{products.length}</em>
          </button>

          <button
            type="button"
            className={activeTab === 'orders' ? 'is-active' : ''}
            onClick={() => setActiveTab('orders')}
          >
            <span>📦 Đơn hàng & Bảo hành</span>
            {kpis.pendingOrders > 0 && (
              <em className="adm-pill-count is-alert">{kpis.pendingOrders}</em>
            )}
          </button>

          <button
            type="button"
            className={activeTab === 'consultations' ? 'is-active' : ''}
            onClick={() => setActiveTab('consultations')}
          >
            <span>🏛 Tư vấn 1:1 (CRM)</span>
            {kpis.newConsultationsCount > 0 && (
              <em className="adm-pill-count is-alert">{kpis.newConsultationsCount}</em>
            )}
          </button>

          <button
            type="button"
            className={activeTab === 'vouchers' ? 'is-active' : ''}
            onClick={() => setActiveTab('vouchers')}
          >
            <span>🎟 Mã ưu đãi VIP</span>
            <em className="adm-pill-count">{vouchers.length}</em>
          </button>

          <button
            type="button"
            className={activeTab === 'members' ? 'is-active' : ''}
            onClick={() => setActiveTab('members')}
          >
            <span>👑 Hội viên Privé</span>
            <em className="adm-pill-count">{members.length}</em>
          </button>

          <button
            type="button"
            className={activeTab === 'journal' ? 'is-active' : ''}
            onClick={() => setActiveTab('journal')}
          >
            <span>📰 Tạp chí Kiến trúc</span>
            <em className="adm-pill-count">{articles.length}</em>
          </button>
        </nav>

        <div className="adm-sidebar_footer">
          <div className="adm-sidebar_user">
            <strong>{user?.name || 'Quản trị viên'}</strong>
            <span>{user?.membershipTier || 'Atelier Director'}</span>
          </div>
          <Link to="/" className="adm-store-btn">
            ↗ Xem cửa hàng trực tiếp
          </Link>
          <button
            type="button"
            className="adm-logout-btn pointer"
            onClick={() => {
              logoutSession();
              nav('/login');
            }}
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* MAIN ADMIN WORKSPACE */}
      <main className="adm-main">
        <header className="adm-topbar">
          <div>
            <span className="hm-eyebrow">HAL MAISON ENTERPRISE CONSOLE</span>
            <h1>
              {activeTab === 'dashboard' && 'Bảng Điều Khiển Doanh Thu & Vận Hành'}
              {activeTab === 'products' && 'Quản Lý Danh Mục Tuyệt Tác & Hình Ảnh'}
              {activeTab === 'orders' && 'Điều Phối Đơn Hàng White-Glove & Bảo Hành'}
              {activeTab === 'consultations' && 'Quản Lý Lịch Hẹn Tư Vấn Thiết Kế 1:1'}
              {activeTab === 'vouchers' && 'Quản Lý Chương Trình Mã Ưu Đãi VIP'}
              {activeTab === 'members' && 'Danh Sách Hội Viên & Hạng Thẻ Đặc Quyền'}
              {activeTab === 'journal' && 'Biên Tập Ấn Phẩm Tạp Chí Kiến Trúc'}
            </h1>
          </div>

          <div className="adm-topbar_actions">
            <button
              type="button"
              className="hm-btn hm-btn-outline"
              onClick={refreshAll}
            >
              ↻ Làm mới dữ liệu
            </button>
            <button
              type="button"
              className="hm-btn hm-btn-bronze"
              onClick={handleOpenAddProduct}
            >
              + Thêm sản phẩm & Tải ảnh
            </button>
          </div>
        </header>

        {loading && !analytics ? (
          <div className="adm-loading">Đang tải dữ liệu quản trị HAL MAISON...</div>
        ) : (
          <div className="adm-content">
            {/* TAB 1: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <>
                <div className="adm-kpi-grid">
                  <div className="adm-kpi-card is-gold">
                    <span>Tổng giá trị đơn hàng (GMV)</span>
                    <strong>{formatCurrencyVND(kpis.grossRevenue || 0)}</strong>
                    <small>
                      Đã nghiệm thu: {formatCurrencyVND(kpis.completedRevenue || 0)}
                    </small>
                  </div>

                  <div className="adm-kpi-card">
                    <span>Giá trị đơn trung bình (AOV)</span>
                    <strong>{formatCurrencyVND(kpis.avgOrderValue || 0)}</strong>
                    <small>Phân khúc Biệt thự & Penthouse</small>
                  </div>

                  <div className="adm-kpi-card">
                    <span>Đơn hàng cần xử lý / Tổng đơn</span>
                    <strong>
                      {kpis.pendingOrders || 0} chờ duyệt / {kpis.totalOrders || 0} đơn
                    </strong>
                    <small>
                      Đang giao lắp: {kpis.deliveringOrders || 0} • Hoàn tất:{' '}
                      {kpis.completedOrders || 0}
                    </small>
                  </div>

                  <div className="adm-kpi-card">
                    <span>Lịch hẹn tư vấn 1:1 & Tồn kho</span>
                    <strong>{kpis.newConsultationsCount || 0} lịch hẹn mới</strong>
                    <small>
                      {kpis.totalProducts || 0} mẫu thiết kế ({kpis.totalStockUnits || 0} chiếc sẵn kho)
                    </small>
                  </div>
                </div>

                <div className="adm-dash-two-col">
                  <div className="adm-card">
                    <div className="adm-card_head">
                      <h3>Hiệu Quả Doanh Thu Theo Không Gian Sống</h3>
                    </div>
                    <div className="adm-bars">
                      {(analytics?.categoryStats || []).map((cat) => {
                        const pct = Math.max(
                          6,
                          Math.round(((cat.revenue || 0) / maxCatRevenue) * 100)
                        );
                        return (
                          <div className="adm-bar-row" key={cat.id}>
                            <div className="adm-bar-row_label">
                              <strong>{cat.name}</strong>
                              <span>
                                {cat.productCount} mẫu • Kho: {cat.totalStock} • Doanh thu:{' '}
                                <strong>{formatCurrencyVND(cat.revenue)}</strong>
                              </span>
                            </div>
                            <div className="adm-bar-track">
                              <div
                                className="adm-bar-fill"
                                style={{ width: `${cat.revenue > 0 ? pct : 4}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="adm-card">
                    <div className="adm-card_head">
                      <h3>⚠ Cảnh Báo Tồn Kho Thấp (≤ 5 chiếc)</h3>
                      <button
                        type="button"
                        className="adm-link-btn pointer"
                        onClick={() => {
                          setProdStockOnly(true);
                          setActiveTab('products');
                        }}
                      >
                        Xem tất cả →
                      </button>
                    </div>
                    <div className="adm-lowstock-list">
                      {(analytics?.lowStockProducts || []).length === 0 ? (
                        <p>Toàn bộ danh mục đều dồi dào tồn kho.</p>
                      ) : (
                        (analytics?.lowStockProducts || []).slice(0, 5).map((p) => (
                          <div className="adm-lowstock-item" key={p._id}>
                            <img src={p.img?.[0]} alt={p.title} />
                            <div>
                              <strong>{p.title}</strong>
                              <span>
                                SKU: {p.sku} • Còn lại: <b>{p.warehouse} chiếc</b>
                              </span>
                            </div>
                            <button
                              type="button"
                              className="adm-mini-btn pointer"
                              onClick={() => handleQuickRestock(p, 5)}
                            >
                              +5 Kho
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="adm-card">
                  <div className="adm-card_head">
                    <h3>Đơn Đặt Hàng Nội Thất Gần Nhất</h3>
                    <button
                      type="button"
                      className="adm-link-btn pointer"
                      onClick={() => setActiveTab('orders')}
                    >
                      Quản lý toàn bộ đơn hàng →
                    </button>
                  </div>
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Mã đơn</th>
                          <th>Khách hàng</th>
                          <th>Ngày đặt</th>
                          <th>Tổng giá trị</th>
                          <th>Trạng thái</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(analytics?.recentOrders || []).map((ord) => {
                          const st =
                            ORDER_STATUS_LABELS[ord.orderStatus] ||
                            ORDER_STATUS_LABELS.pending;
                          return (
                            <tr key={ord._id}>
                              <td><strong>{ord._id}</strong></td>
                              <td>
                                {ord.customerName}
                                <br />
                                <small>{ord.customerPhone}</small>
                              </td>
                              <td>{ord.orderDay}</td>
                              <td><strong>{formatCurrencyVND(ord.totalOrder)}</strong></td>
                              <td>
                                <span className={`hm-status-badge ${st.cls}`}>{st.label}</span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="adm-mini-btn pointer"
                                  onClick={() => setInspectingOrder(ord)}
                                >
                                  Chi tiết & In phiếu
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: PRODUCTS & IMAGE UPLOAD */}
            {activeTab === 'products' && (
              <div className="adm-card">
                <div className="adm-toolbar">
                  <div className="adm-toolbar_left">
                    <input
                      type="text"
                      placeholder="Tìm theo tên sản phẩm, SKU, chất liệu..."
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                    />
                    <select
                      value={prodRoomFilter}
                      onChange={(e) => setProdRoomFilter(e.target.value)}
                    >
                      <option value="all">Tất cả 5 Không gian</option>
                      <option value="phong-khach">Phòng Khách</option>
                      <option value="phong-an">Phòng Ăn</option>
                      <option value="phong-ngu">Phòng Ngủ</option>
                      <option value="phong-lam-viec">Phòng Làm Việc</option>
                      <option value="den-trang-tri">Đèn & Nghệ Thuật</option>
                    </select>
                    <label className="adm-check pointer">
                      <input
                        type="checkbox"
                        checked={prodStockOnly}
                        onChange={(e) => setProdStockOnly(e.target.checked)}
                      />
                      <span>Chỉ hiện sắp hết kho (≤ 5)</span>
                    </label>
                  </div>

                  <button
                    type="button"
                    className="hm-btn hm-btn-primary"
                    onClick={handleOpenAddProduct}
                  >
                    + Thêm sản phẩm mới (Tải ảnh)
                  </button>
                </div>

                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Sản phẩm & Ảnh</th>
                        <th>Không gian / BST</th>
                        <th>Giá bán</th>
                        <th>Tồn kho</th>
                        <th>Hiển thị</th>
                        <th>Hành động</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p._id}>
                          <td>
                            <div className="adm-prod-cell">
                              <img src={p.img?.[0]} alt={p.title} />
                              <div>
                                <strong>{p.title}</strong>
                                <span>
                                  SKU: {p.sku} • {p.img?.length || 1} ảnh • {p.dimensions}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <strong>{p.categoryName}</strong>
                            <br />
                            <small>{p.collectionName}</small>
                          </td>
                          <td>
                            <strong>{formatCurrencyVND(p.price)}</strong>
                            {p.originalPrice > p.price && (
                              <>
                                <br />
                                <small style={{ textDecoration: 'line-through', color: '#8c8277' }}>
                                  {formatCurrencyVND(p.originalPrice)}
                                </small>
                              </>
                            )}
                          </td>
                          <td>
                            <div className="adm-stock-stepper">
                              <button
                                type="button"
                                onClick={() => handleQuickRestock(p, -1)}
                              >
                                −
                              </button>
                              <strong className={p.warehouse <= 5 ? 'is-low' : ''}>
                                {p.warehouse}
                              </strong>
                              <button
                                type="button"
                                onClick={() => handleQuickRestock(p, 1)}
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              <button
                                type="button"
                                className={`adm-flag-pill pointer ${
                                  p.isFeatured ? 'is-on' : ''
                                }`}
                                onClick={() => handleQuickToggleProduct(p, 'isFeatured')}
                              >
                                {p.isFeatured ? '★ Nổi bật' : '☆ Thường'}
                              </button>
                              <button
                                type="button"
                                className={`adm-flag-pill pointer ${
                                  p.isNewArrival ? 'is-on' : ''
                                }`}
                                onClick={() => handleQuickToggleProduct(p, 'isNewArrival')}
                              >
                                {p.isNewArrival ? '✦ Mới 2026' : 'Tiêu chuẩn'}
                              </button>
                            </div>
                          </td>
                          <td>
                            <div className="adm-row-btns">
                              <button
                                type="button"
                                className="adm-mini-btn pointer"
                                onClick={() => handleOpenEditProduct(p)}
                              >
                                Sửa & Ảnh
                              </button>
                              <button
                                type="button"
                                className="adm-mini-btn is-danger pointer"
                                onClick={() => handleDeleteProduct(p)}
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: ORDERS */}
            {activeTab === 'orders' && (
              <div className="adm-card">
                <div className="adm-toolbar">
                  <div className="adm-toolbar_left">
                    <input
                      type="text"
                      placeholder="Tìm mã đơn, tên khách, SĐT..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                    />
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                    >
                      <option value="all">Tất cả trạng thái ({orders.length})</option>
                      <option value="pending">Chờ xác nhận</option>
                      <option value="confirmed">Đã xác nhận</option>
                      <option value="delivering">Đang giao White-Glove</option>
                      <option value="completed">Đã bàn giao hoàn tất</option>
                      <option value="cancelled">Đã hủy</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    className="hm-btn hm-btn-outline"
                    onClick={exportOrdersCSV}
                  >
                    ⬇ Xuất báo cáo CSV
                  </button>
                </div>

                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Mã đơn & Ngày</th>
                        <th>Khách hàng & Địa chỉ</th>
                        <th>Sản phẩm</th>
                        <th>Thanh toán & Cọc</th>
                        <th>Trạng thái giao lắp</th>
                        <th>Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((ord) => (
                        <tr key={ord._id}>
                          <td>
                            <strong>{ord._id}</strong>
                            <br />
                            <small>Đặt: {ord.orderDay}</small>
                            {ord.deliveryDate && (
                              <>
                                <br />
                                <small style={{ color: '#276749' }}>Giao: {ord.deliveryDate}</small>
                              </>
                            )}
                          </td>
                          <td style={{ maxWidth: 260 }}>
                            <strong>{ord.customerName}</strong> ({ord.customerPhone})
                            <br />
                            <small>{ord.address}</small>
                          </td>
                          <td>{ord.items?.length || 0} tuyệt tác</td>
                          <td>
                            <strong>{formatCurrencyVND(ord.totalOrder)}</strong>
                            <br />
                            <small>
                              {PAYMENT_LABELS[ord.paymentStatus] ||
                                (ord.orderStatus === 'completed'
                                  ? 'Đã thanh toán 100%'
                                  : 'Chờ cọc / COD')}
                            </small>
                          </td>
                          <td>
                            <select
                              className="adm-status-select"
                              value={ord.orderStatus}
                              onChange={(e) =>
                                handleUpdateOrder(ord._id, {
                                  orderStatus: e.target.value,
                                })
                              }
                            >
                              <option value="pending">Chờ xác nhận</option>
                              <option value="confirmed">Đã xác nhận</option>
                              <option value="delivering">Đang giao White-Glove</option>
                              <option value="completed">Đã bàn giao hoàn tất</option>
                              <option value="cancelled">Hủy đơn</option>
                            </select>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="adm-mini-btn pointer"
                              onClick={() => setInspectingOrder(ord)}
                            >
                              Chi tiết & Bảo hành
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: CONSULTATIONS CRM */}
            {activeTab === 'consultations' && (
              <div className="adm-card">
                <div className="adm-toolbar">
                  <div className="adm-toolbar_left">
                    {[{ id: 'all', label: 'Tất cả lịch hẹn' }, ...CONSULT_STAGES].map(
                      (st) => (
                        <button
                          type="button"
                          key={st.id}
                          className={`hm-pill pointer ${
                            consultFilter === st.id ? 'is-active' : ''
                          }`}
                          onClick={() => setConsultFilter(st.id)}
                        >
                          {st.label}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {filteredConsults.length === 0 ? (
                  <p style={{ padding: 24, color: '#635b53' }}>
                    Chưa có lịch hẹn tư vấn nào trong mục này.
                  </p>
                ) : (
                  <div className="adm-crm-list">
                    {filteredConsults.map((c) => {
                      const stage =
                        CONSULT_STAGES.find((s) => s.id === (c.status || 'new')) ||
                        CONSULT_STAGES[0];
                      const noteVal =
                        consultNotesDraft[c._id] !== undefined
                          ? consultNotesDraft[c._id]
                          : c.adminNotes || '';
                      return (
                        <div className="adm-crm-card" key={c._id}>
                          <div className="adm-crm-card_top">
                            <div>
                              <span className="hm-eyebrow">
                                {c._id} • SHOWROOM: {c.showroomId?.toUpperCase()}
                              </span>
                              <h4>
                                {c.fullName} — {c.phone}{' '}
                                {c.email ? `(${c.email})` : ''}
                              </h4>
                              <p className="adm-crm-meta">
                                Không gian: <strong>{c.spaceType}</strong> • Ngân sách:{' '}
                                <strong>{c.budgetRange}</strong>
                                {c.preferredDate && (
                                  <>
                                    {' '}
                                    • Ngày hẹn khách chọn: <strong>{c.preferredDate}</strong>
                                  </>
                                )}
                              </p>
                            </div>
                            <span className={`hm-status-badge ${stage.cls}`}>
                              {stage.label}
                            </span>
                          </div>

                          {c.message && (
                            <div className="adm-crm-msg">
                              <strong>Yêu cầu của khách:</strong> &ldquo;{c.message}&rdquo;
                            </div>
                          )}

                          <div className="adm-crm-controls">
                            <div className="hm-field">
                              <label>Bước xử lý CRM</label>
                              <select
                                value={c.status || 'new'}
                                onChange={(e) =>
                                  handleUpdateConsult(c._id, { status: e.target.value })
                                }
                              >
                                {CONSULT_STAGES.map((s) => (
                                  <option value={s.id} key={s.id}>
                                    {s.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="hm-field">
                              <label>Phân công Kiến trúc sư</label>
                              <select
                                value={c.assignedArchitect || ARCHITECTS[0]}
                                onChange={(e) =>
                                  handleUpdateConsult(c._id, {
                                    assignedArchitect: e.target.value,
                                  })
                                }
                              >
                                {ARCHITECTS.map((arch) => (
                                  <option value={arch} key={arch}>
                                    {arch}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="hm-field adm-crm-note">
                              <label>Biên bản làm việc & Báo giá nội bộ</label>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <input
                                  type="text"
                                  placeholder="Ghi chú kích thước mặt bằng, mẫu da khách thích..."
                                  value={noteVal}
                                  onChange={(e) =>
                                    setConsultNotesDraft({
                                      ...consultNotesDraft,
                                      [c._id]: e.target.value,
                                    })
                                  }
                                />
                                <button
                                  type="button"
                                  className="adm-mini-btn pointer"
                                  onClick={() =>
                                    handleUpdateConsult(c._id, { adminNotes: noteVal })
                                  }
                                >
                                  Lưu ghi chú
                                </button>
                                <button
                                  type="button"
                                  className="adm-mini-btn is-danger pointer"
                                  onClick={() => handleDeleteConsult(c._id)}
                                >
                                  Xóa
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: VOUCHERS */}
            {activeTab === 'vouchers' && (
              <div className="adm-dash-two-col">
                <div className="adm-card">
                  <h3>Phát Hành Mã Ưu Đãi VIP Mới</h3>
                  <form
                    onSubmit={handleCreateVoucher}
                    style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}
                  >
                    <div className="hm-field">
                      <label>Mã Code (Viết liền in hoa) *</label>
                      <input
                        type="text"
                        required
                        placeholder="VD: PENTHOUSE15"
                        value={voucherForm.code}
                        onChange={(e) =>
                          setVoucherForm({
                            ...voucherForm,
                            code: e.target.value.toUpperCase(),
                          })
                        }
                      />
                    </div>

                    <div className="hm-field">
                      <label>Hình thức ưu đãi</label>
                      <select
                        value={voucherForm.discountType}
                        onChange={(e) =>
                          setVoucherForm({ ...voucherForm, discountType: e.target.value })
                        }
                      >
                        <option value="percent">Giảm theo phần trăm (%)</option>
                        <option value="fixed">Giảm số tiền trực tiếp (VNĐ)</option>
                      </select>
                    </div>

                    <div className="hm-form-grid" style={{ marginBottom: 0 }}>
                      <div className="hm-field">
                        <label>
                          {voucherForm.discountType === 'percent'
                            ? 'Mức giảm (%) *'
                            : 'Số tiền giảm (VNĐ) *'}
                        </label>
                        <input
                          type="number"
                          required
                          value={voucherForm.value}
                          onChange={(e) =>
                            setVoucherForm({ ...voucherForm, value: e.target.value })
                          }
                        />
                      </div>

                      <div className="hm-field">
                        <label>Giảm tối đa (VNĐ)</label>
                        <input
                          type="number"
                          value={voucherForm.maxDiscount}
                          onChange={(e) =>
                            setVoucherForm({ ...voucherForm, maxDiscount: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="hm-field">
                      <label>Đơn hàng tối thiểu (VNĐ)</label>
                      <input
                        type="number"
                        value={voucherForm.minOrder}
                        onChange={(e) =>
                          setVoucherForm({ ...voucherForm, minOrder: e.target.value })
                        }
                      />
                    </div>

                    <div className="hm-field">
                      <label>Mô tả hiển thị cho khách VIP</label>
                      <input
                        type="text"
                        placeholder="VD: Ưu đãi 15% mừng tân gia Penthouse..."
                        value={voucherForm.description}
                        onChange={(e) =>
                          setVoucherForm({ ...voucherForm, description: e.target.value })
                        }
                      />
                    </div>

                    <button type="submit" className="hm-btn hm-btn-primary">
                      + Tạo mã ưu đãi
                    </button>
                  </form>
                </div>

                <div className="adm-card">
                  <h3>Danh Sách Mã Ưu Đãi Hiện Hành ({vouchers.length})</h3>
                  <div className="adm-crm-list" style={{ marginTop: 16 }}>
                    {vouchers.map((v) => (
                      <div className="adm-crm-card" key={v.code}>
                        <div className="adm-crm-card_top">
                          <div>
                            <h4>{v.code}</h4>
                            <p style={{ fontSize: 13, color: '#635b53' }}>{v.description}</p>
                            <small>
                              Đơn tối thiểu: {formatCurrencyVND(v.minOrder)} • Tối đa:{' '}
                              {formatCurrencyVND(v.maxDiscount)}
                            </small>
                          </div>
                          <div className="adm-row-btns">
                            <button
                              type="button"
                              className={`adm-flag-pill pointer ${
                                v.isActive !== false ? 'is-on' : ''
                              }`}
                              onClick={() => handleToggleVoucher(v)}
                            >
                              {v.isActive !== false ? 'Đang bật' : 'Tạm tắt'}
                            </button>
                            <button
                              type="button"
                              className="adm-mini-btn is-danger pointer"
                              onClick={() => handleDeleteVoucher(v.code)}
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: VIP MEMBERS */}
            {activeTab === 'members' && (
              <div className="adm-card">
                <div className="adm-card_head">
                  <h3>Hội Viên HAL MAISON & Xét Hạng Đặc Quyền</h3>
                </div>
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Hội viên</th>
                        <th>Liên hệ</th>
                        <th>Địa chỉ bàn giao</th>
                        <th>Số đơn</th>
                        <th>Tổng chi tiêu</th>
                        <th>Hạng thẻ Privé</th>
                      </tr>
                    </thead>
                    <tbody>
                      {members.map((m) => (
                        <tr key={m._id}>
                          <td>
                            <strong>{m.name || m.username}</strong>
                            <br />
                            <small>@{m.username} ({m.role})</small>
                          </td>
                          <td>
                            {m.phoneNumber || '—'}
                            <br />
                            <small>{m.email}</small>
                          </td>
                          <td style={{ maxWidth: 260 }}><small>{m.address || '—'}</small></td>
                          <td><strong>{m.orderCount}</strong> đơn</td>
                          <td><strong>{formatCurrencyVND(m.totalSpent)}</strong></td>
                          <td>
                            <select
                              className="adm-status-select"
                              value={m.membershipTier || 'Maison Member'}
                              onChange={(e) =>
                                handleUpdateMemberTier(m._id, e.target.value)
                              }
                            >
                              <option value="Maison Member">Maison Member</option>
                              <option value="Gold Atelier">Gold Atelier</option>
                              <option value="Diamond Privé">Diamond Privé</option>
                              <option value="Atelier Director">Atelier Director</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 7: EDITORIAL JOURNAL */}
            {activeTab === 'journal' && (
              <div className="adm-dash-two-col">
                <div className="adm-card">
                  <h3>Đăng Bài Viết Tạp Chí Kiến Trúc Mới</h3>
                  <form
                    onSubmit={handleCreateArticle}
                    style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}
                  >
                    <div className="hm-field">
                      <label>Tiêu đề bài viết *</label>
                      <input
                        type="text"
                        required
                        placeholder="VD: Nghệ Thuật Phối Gỗ Óc Chó & Đá Travertine"
                        value={articleForm.title}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, title: e.target.value })
                        }
                      />
                    </div>

                    <div className="hm-form-grid" style={{ marginBottom: 0 }}>
                      <div className="hm-field">
                        <label>Chuyên mục</label>
                        <input
                          type="text"
                          value={articleForm.category}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, category: e.target.value })
                          }
                        />
                      </div>
                      <div className="hm-field">
                        <label>Thời lượng đọc</label>
                        <input
                          type="text"
                          value={articleForm.readTime}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, readTime: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="hm-field">
                      <label>Tải ảnh bìa bài viết từ máy tính</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadArticleCover(e.target.files?.[0])}
                      />
                      {uploadingArticleImg && <small>Đang tải ảnh bìa...</small>}
                      {articleForm.img && (
                        <img
                          src={articleForm.img}
                          alt="Cover preview"
                          style={{
                            marginTop: 8,
                            height: 120,
                            width: '100%',
                            objectFit: 'cover',
                            borderRadius: 6,
                          }}
                        />
                      )}
                    </div>

                    <div className="hm-field">
                      <label>Đoạn dẫn tóm tắt (Excerpt) *</label>
                      <textarea
                        rows="2"
                        required
                        value={articleForm.excerpt}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, excerpt: e.target.value })
                        }
                      />
                    </div>

                    <div className="hm-field">
                      <label>Nội dung chi tiết (Mỗi đoạn xuống dòng)</label>
                      <textarea
                        rows="5"
                        value={articleForm.content}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, content: e.target.value })
                        }
                      />
                    </div>

                    <button type="submit" className="hm-btn hm-btn-primary">
                      Xuất bản bài viết
                    </button>
                  </form>
                </div>

                <div className="adm-card">
                  <h3>Ấn Phẩm Đã Xuất Bản ({articles.length})</h3>
                  <div className="adm-crm-list" style={{ marginTop: 16 }}>
                    {articles.map((art) => (
                      <div className="adm-lowstock-item" key={art.id}>
                        <img src={art.img} alt={art.title} />
                        <div style={{ flex: 1 }}>
                          <strong>{art.title}</strong>
                          <span>
                            {art.category} • {art.date}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="adm-mini-btn is-danger pointer"
                          onClick={() => handleDeleteArticle(art.id)}
                        >
                          Xóa
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {productModalOpen && (
        <ProductFormModal
          initialProduct={editingProduct}
          onClose={() => {
            setProductModalOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
          showToast={showToast}
        />
      )}

      {inspectingOrder && (
        <OrderDetailModal
          order={inspectingOrder}
          onClose={() => setInspectingOrder(null)}
          onUpdateOrder={handleUpdateOrder}
        />
      )}
    </div>
  );
};

export default AdminPage;
