import { useState, useRef } from 'react';
import {
  uploadProductImagesAPI,
  readFileAsDataURL,
} from '../../services/admin.api';

const ROOM_CATEGORIES = [
  {
    id: 'phong-khach',
    name: 'Phòng Khách',
    subs: [
      { id: 'sofa-cao-cap', name: 'Sofa Da & Nỉ Cao Cấp' },
      { id: 'ghe-thu-gian', name: 'Ghế Thư Giãn Lounge' },
      { id: 'ban-tra', name: 'Bàn Trà Đá Cẩm Thạch' },
      { id: 'tu-console', name: 'Tủ Kệ Console & Tivi' },
    ],
  },
  {
    id: 'phong-an',
    name: 'Phòng Ăn',
    subs: [
      { id: 'ban-an-go', name: 'Bàn Ăn Gỗ Nguyên Khối' },
      { id: 'ban-an-da', name: 'Bàn Ăn Đá Tự Nhiên' },
      { id: 'tu-sideboard', name: 'Tủ Sideboard & Quầy Rượu' },
    ],
  },
  {
    id: 'phong-ngu',
    name: 'Phòng Ngủ',
    subs: [
      { id: 'giuong-master', name: 'Giường Ngủ Master' },
      { id: 'tu-quan-ao', name: 'Hệ Tủ Áo Kính Cường Lực' },
      { id: 'tab-dau-giuong', name: 'Tab Đầu Giường & Ghế Đôn' },
    ],
  },
  {
    id: 'phong-lam-viec',
    name: 'Phòng Làm Việc',
    subs: [
      { id: 'ban-giam-doc', name: 'Bàn Giám Đốc & Bàn Viết' },
      { id: 'he-tu-sach', name: 'Hệ Tủ Sách Kiến Trúc' },
      { id: 'ghe-lam-viec', name: 'Ghế Làm Việc Bọc Da' },
    ],
  },
  {
    id: 'den-trang-tri',
    name: 'Đèn & Nghệ Thuật',
    subs: [
      { id: 'den-chum', name: 'Đèn Chùm Điêu Khắc' },
      { id: 'den-san', name: 'Đèn Sàn Kiến Trúc' },
    ],
  },
];

const PRESET_GALLERY = [
  { label: 'Sofa Da Ý', url: '/images/furniture/sofa-leather.jpg' },
  { label: 'Phòng Khách Lớn', url: '/images/furniture/hero-living.jpg' },
  { label: 'Ghế Bouclé', url: '/images/furniture/armchair-velvet.jpg' },
  { label: 'Bàn Trà Đá', url: '/images/furniture/table-marble.jpg' },
  { label: 'Bàn Ăn Óc Chó', url: '/images/furniture/dining-walnut.jpg' },
  { label: 'Bàn Ăn Đá Oval', url: '/images/furniture/dining-marble.jpg' },
  { label: 'Tủ Sideboard', url: '/images/furniture/sideboard-oak.jpg' },
  { label: 'Giường Master', url: '/images/furniture/bed-master.jpg' },
  { label: 'Tủ Kính Đồng', url: '/images/furniture/wardrobe-glass.jpg' },
  { label: 'Bàn Giám Đốc', url: '/images/furniture/desk-study.jpg' },
  { label: 'Tủ Sách LED', url: '/images/furniture/bookshelf-brass.jpg' },
  { label: 'Đèn Chùm', url: '/images/furniture/lamp-chandelier.jpg' },
  { label: 'Đèn Sàn Đá', url: '/images/furniture/lamp-floor.jpg' },
];

const DEFAULT_PRODUCT = {
  title: '',
  sku: '',
  category: 'phong-khach',
  subCategory: 'sofa-cao-cap',
  collection: 'milano-heritage',
  price: '',
  originalPrice: '',
  warehouse: 6,
  designer: 'Studio HAL Milano',
  origin: 'Milan, Italia',
  dimensions: 'D240 x R100 x C76 cm',
  material: 'Da bò Full-grain Tuscany & Gỗ Óc Chó Bắc Mỹ hạng FAS',
  warranty: 'Bảo hành khung 10 năm, bề mặt 5 năm',
  leadTime: 'Giao & lắp đặt White-Glove trong 3 - 5 ngày',
  description: '',
  img: [],
  variants: ['Phiên bản Tiêu Chuẩn Showroom'],
  highlights: [
    'Chế tác thủ công chuẩn châu Âu từ vật liệu tự nhiên tuyển chọn',
    'Miễn phí giao & lắp đặt White-Glove tận phòng trên toàn quốc',
  ],
  isFeatured: false,
  isNewArrival: true,
};

const ProductFormModal = ({ initialProduct, onClose, onSave, showToast }) => {
  const isEdit = Boolean(initialProduct?._id);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(() => {
    if (!initialProduct) return DEFAULT_PRODUCT;
    return {
      ...DEFAULT_PRODUCT,
      ...initialProduct,
      price: initialProduct.price ?? '',
      originalPrice: initialProduct.originalPrice ?? '',
      img: Array.isArray(initialProduct.img)
        ? [...initialProduct.img]
        : initialProduct.img
          ? [initialProduct.img]
          : [],
      variants:
        Array.isArray(initialProduct.variants) && initialProduct.variants.length > 0
          ? [...initialProduct.variants]
          : ['Phiên bản Tiêu Chuẩn Showroom'],
      highlights:
        Array.isArray(initialProduct.highlights) && initialProduct.highlights.length > 0
          ? [...initialProduct.highlights]
          : ['Chế tác thủ công chuẩn châu Âu'],
    };
  });

  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [showPresets, setShowPresets] = useState(false);
  const [newVariant, setNewVariant] = useState('');
  const [newHighlight, setNewHighlight] = useState('');
  const [saving, setSaving] = useState(false);

  const currentRoom =
    ROOM_CATEGORIES.find((c) => c.id === form.category) || ROOM_CATEGORIES[0];

  const handleCategoryChange = (nextCatId) => {
    const found = ROOM_CATEGORIES.find((c) => c.id === nextCatId);
    setForm((prev) => ({
      ...prev,
      category: nextCatId,
      subCategory: found?.subs?.[0]?.id || 'sofa-cao-cap',
    }));
  };

  const processFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP).', 'error');
      return;
    }

    const oversized = files.find((f) => f.size > 8 * 1024 * 1024);
    if (oversized) {
      showToast(`Ảnh "${oversized.name}" vượt quá 8MB. Vui lòng chọn ảnh nhẹ hơn.`, 'error');
      return;
    }

    try {
      setUploading(true);
      const encoded = await Promise.all(files.map((f) => readFileAsDataURL(f)));
      const res = await uploadProductImagesAPI(encoded);
      setUploading(false);

      if (res?.status === 201 && Array.isArray(res.urls)) {
        setForm((prev) => ({
          ...prev,
          img: [...prev.img, ...res.urls],
        }));
        showToast(res.message);
      } else {
        showToast(res?.message || 'Tải ảnh thất bại.', 'error');
      }
    } catch (err) {
      setUploading(false);
      showToast(err.message || 'Lỗi đọc tệp hình ảnh.', 'error');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer?.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  const addImageUrl = (urlToAdd) => {
    const clean = String(urlToAdd || '').trim();
    if (!clean) return;
    setForm((prev) => ({
      ...prev,
      img: prev.img.includes(clean) ? prev.img : [...prev.img, clean],
    }));
    setManualUrl('');
  };

  const setPrimaryImage = (idx) => {
    setForm((prev) => {
      const next = [...prev.img];
      const [picked] = next.splice(idx, 1);
      next.unshift(picked);
      return { ...prev, img: next };
    });
  };

  const moveImage = (idx, dir) => {
    setForm((prev) => {
      const next = [...prev.img];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, img: next };
    });
  };

  const removeImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      img: prev.img.filter((_, i) => i !== idx),
    }));
  };

  const addVariantItem = () => {
    const v = newVariant.trim();
    if (!v) return;
    setForm((prev) => ({ ...prev, variants: [...prev.variants, v] }));
    setNewVariant('');
  };

  const addHighlightItem = () => {
    const h = newHighlight.trim();
    if (!h) return;
    setForm((prev) => ({ ...prev, highlights: [...prev.highlights, h] }));
    setNewHighlight('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.img.length === 0) {
      showToast('Vui lòng tải lên hoặc chọn ít nhất 1 hình ảnh cho sản phẩm.', 'error');
      return;
    }

    setSaving(true);
    await onSave({
      ...form,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      warehouse: Number(form.warehouse),
    });
    setSaving(false);
  };

  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <div
        className="adm-modal adm-modal-wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="adm-modal_header">
          <div>
            <span className="hm-eyebrow">
              {isEdit ? `CHỈNH SỬA SẢN PHẨM • ${form.sku}` : 'THÊM TUYỆT TÁC MỚI'}
            </span>
            <h2>{isEdit ? form.title : 'Khởi Tạo Sản Phẩm Nội Thất Cao Cấp'}</h2>
          </div>
          <button type="button" className="adm-close-btn pointer" onClick={onClose}>
            ✕
          </button>
        </div>

        <form className="adm-modal_body" onSubmit={handleSubmit}>
          {/* 1. IMAGE UPLOAD SECTION */}
          <div className="adm-section">
            <div className="adm-section_head">
              <h3>1. Hình Ảnh Sản Phẩm & Góc Chụp ({form.img.length} ảnh) *</h3>
              <button
                type="button"
                className="adm-link-btn pointer"
                onClick={() => setShowPresets(!showPresets)}
              >
                {showPresets ? 'Ẩn thư viện ảnh mẫu' : '+ Chọn thêm từ thư viện Showroom'}
              </button>
            </div>

            <div
              className={`adm-dropzone ${dragActive ? 'is-dragover' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                hidden
                onChange={(e) => {
                  processFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <div className="adm-dropzone_icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              {uploading ? (
                <strong>Đang tải ảnh lên máy chủ Express...</strong>
              ) : (
                <>
                  <strong>Kéo thả hình ảnh vào đây hoặc bấm để chọn ảnh từ máy tính</strong>
                  <span>Hỗ trợ chọn nhiều ảnh cùng lúc (JPG, PNG, WEBP — tối đa 8MB/ảnh)</span>
                </>
              )}
            </div>

            <div className="adm-url-bar">
              <input
                type="text"
                placeholder="Hoặc dán đường dẫn URL hình ảnh trực tiếp..."
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
              />
              <button
                type="button"
                className="hm-btn hm-btn-outline"
                onClick={() => addImageUrl(manualUrl)}
              >
                Thêm URL
              </button>
            </div>

            {showPresets && (
              <div className="adm-presets">
                {PRESET_GALLERY.map((item) => (
                  <button
                    type="button"
                    key={item.url}
                    className="adm-preset-chip pointer"
                    onClick={() => addImageUrl(item.url)}
                  >
                    <img src={item.url} alt={item.label} />
                    <span>+ {item.label}</span>
                  </button>
                ))}
              </div>
            )}

            {form.img.length > 0 && (
              <div className="adm-gallery-grid">
                {form.img.map((src, idx) => (
                  <div
                    className={`adm-gallery-item ${idx === 0 ? 'is-cover' : ''}`}
                    key={`${src}-${idx}`}
                  >
                    <img src={src} alt={`Ảnh ${idx + 1}`} />
                    {idx === 0 && <span className="adm-cover-tag">ẢNH BÌA CHÍNH</span>}
                    <div className="adm-gallery-item_actions">
                      {idx > 0 && (
                        <button
                          type="button"
                          title="Đặt làm ảnh bìa chính"
                          onClick={() => setPrimaryImage(idx)}
                        >
                          ★ Bìa
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveImage(idx, -1)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        disabled={idx === form.img.length - 1}
                        onClick={() => moveImage(idx, 1)}
                      >
                        →
                      </button>
                      <button
                        type="button"
                        className="is-del"
                        onClick={() => removeImage(idx)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. CORE PRODUCT INFO */}
          <div className="adm-section">
            <h3>2. Định Danh, Phân Loại & Giá Bán</h3>
            <div className="hm-form-grid" style={{ marginBottom: 14 }}>
              <div className="hm-field is-full">
                <label>Tên tuyệt tác nội thất *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Sofa Da Bò Ý Nguyên Tấm Bellagio Modular"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label>Mã SKU (Để trống sẽ tự sinh)</label>
                <input
                  type="text"
                  placeholder="VD: HM-LV-009"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                />
              </div>

              <div className="hm-field">
                <label>Bộ sưu tập</label>
                <select
                  value={form.collection}
                  onChange={(e) => setForm({ ...form, collection: e.target.value })}
                >
                  <option value="milano-heritage">Milano Heritage 2026</option>
                  <option value="nordic-quiet-luxury">Nordic Quiet Luxury</option>
                  <option value="atelier-architectural">Atelier Architectural</option>
                </select>
              </div>

              <div className="hm-field">
                <label>Không gian sống *</label>
                <select
                  value={form.category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                >
                  {ROOM_CATEGORIES.map((c) => (
                    <option value={c.id} key={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hm-field">
                <label>Dòng sản phẩm chi tiết</label>
                <select
                  value={form.subCategory}
                  onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
                >
                  {currentRoom.subs.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hm-field">
                <label>Giá bán chính thức (VNĐ) *</label>
                <input
                  type="number"
                  required
                  min="100000"
                  placeholder="148000000"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label>Giá niêm yết gốc trước ưu đãi (VNĐ)</label>
                <input
                  type="number"
                  placeholder="165000000 (Tùy chọn)"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label>Số lượng tồn kho sẵn có *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={form.warehouse}
                  onChange={(e) => setForm({ ...form, warehouse: e.target.value })}
                />
              </div>

              <div className="hm-field adm-checkbox-group">
                <label className="adm-check pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isFeatured)}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  <span>Gắn nhãn Tuyệt tác nổi bật (Trang chủ)</span>
                </label>
                <label className="adm-check pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isNewArrival)}
                    onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                  />
                  <span>Gắn nhãn Mới ra mắt 2026</span>
                </label>
              </div>
            </div>
          </div>

          {/* 3. TECHNICAL SPECIFICATIONS */}
          <div className="adm-section">
            <h3>3. Thông Số Chế Tác, Kích Thước & Bảo Hành</h3>
            <div className="hm-form-grid" style={{ marginBottom: 14 }}>
              <div className="hm-field">
                <label>Nhà thiết kế / Studio</label>
                <input
                  type="text"
                  value={form.designer}
                  onChange={(e) => setForm({ ...form, designer: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label>Xuất xứ chế tác</label>
                <input
                  type="text"
                  value={form.origin}
                  onChange={(e) => setForm({ ...form, origin: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label>Kích thước tiêu chuẩn</label>
                <input
                  type="text"
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label>Chế độ bảo hành</label>
                <input
                  type="text"
                  value={form.warranty}
                  onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                />
              </div>

              <div className="hm-field is-full">
                <label>Vật liệu tuyển chọn</label>
                <input
                  type="text"
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                />
              </div>

              <div className="hm-field is-full">
                <label>Tiến độ bàn giao White-Glove</label>
                <input
                  type="text"
                  value={form.leadTime}
                  onChange={(e) => setForm({ ...form, leadTime: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* 4. VARIANTS & STORY */}
          <div className="adm-section">
            <h3>4. Các Phiên Bản Cấu Hình & Câu Chuyện Thiết Kế</h3>

            <div className="hm-field" style={{ marginBottom: 16 }}>
              <label>Danh sách phiên bản vật liệu / kích thước khách được chọn</label>
              <div className="adm-tag-list">
                {form.variants.map((v, idx) => (
                  <span className="adm-tag" key={idx}>
                    {v}
                    {form.variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            variants: form.variants.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        ✕
                      </button>
                    )}
                  </span>
                ))}
              </div>
              <div className="adm-url-bar">
                <input
                  type="text"
                  placeholder="Nhập phiên bản mới (VD: Da Bò Cognac / Chân Đồng 3m2)..."
                  value={newVariant}
                  onChange={(e) => setNewVariant(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addVariantItem();
                    }
                  }}
                />
                <button
                  type="button"
                  className="hm-btn hm-btn-outline"
                  onClick={addVariantItem}
                >
                  + Thêm phiên bản
                </button>
              </div>
            </div>

            <div className="hm-field" style={{ marginBottom: 16 }}>
              <label>Mô tả câu chuyện thiết kế</label>
              <textarea
                rows="3"
                placeholder="Mô tả cảm hứng kiến trúc, độ hoàn thiện thủ công và trải nghiệm sử dụng..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="hm-field">
              <label>Điểm nhấn chế tác thủ công (Highlights)</label>
              <ul className="adm-hl-list">
                {form.highlights.map((hl, idx) => (
                  <li key={idx}>
                    <span>✦ {hl}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          highlights: form.highlights.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      Xóa
                    </button>
                  </li>
                ))}
              </ul>
              <div className="adm-url-bar">
                <input
                  type="text"
                  placeholder="Thêm điểm nhấn kỹ thuật / vật liệu..."
                  value={newHighlight}
                  onChange={(e) => setNewHighlight(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addHighlightItem();
                    }
                  }}
                />
                <button
                  type="button"
                  className="hm-btn hm-btn-outline"
                  onClick={addHighlightItem}
                >
                  + Thêm điểm nhấn
                </button>
              </div>
            </div>
          </div>

          <div className="adm-modal_footer">
            <button type="button" className="hm-btn hm-btn-outline" onClick={onClose}>
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="hm-btn hm-btn-primary"
              disabled={saving || uploading}
            >
              {saving
                ? 'Đang lưu sản phẩm...'
                : isEdit
                  ? 'Lưu cập nhật sản phẩm'
                  : 'Xuất bản sản phẩm mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
