import { getDB, updateDB } from '../models/store.model.js';

function normalizeText(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export async function listProducts(req, res, next) {
  try {
    const db = await getDB();
    const {
      category,
      subCategory,
      collection,
      minPrice,
      maxPrice,
      inStock,
      q,
      sort = 'featured',
    } = req.query;

    let items = [...db.products];

    if (category && category !== 'all') {
      items = items.filter((p) => p.category === category);
    }

    if (subCategory && subCategory !== 'all') {
      items = items.filter((p) => p.subCategory === subCategory);
    }

    if (collection && collection !== 'all') {
      items = items.filter((p) => p.collection === collection);
    }

    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (!Number.isNaN(min)) items = items.filter((p) => p.price >= min);
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (!Number.isNaN(max)) items = items.filter((p) => p.price <= max);
    }

    if (inStock === 'true') {
      items = items.filter((p) => Number(p.warehouse) > 0);
    }

    if (q && String(q).trim()) {
      const kw = normalizeText(q);
      items = items.filter((p) => {
        const haystack = normalizeText(
          `${p.title} ${p.sku} ${p.categoryName} ${p.collectionName} ${p.material} ${p.designer} ${p.description}`
        );
        return haystack.includes(kw);
      });
    }

    if (sort === 'price_asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (sort === 'newest') {
      items.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    } else if (sort === 'rating') {
      items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      items.sort(
        (a, b) =>
          Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
          (b.reviewCount || 0) - (a.reviewCount || 0)
      );
    }

    return res.json({
      status: 200,
      total: items.length,
      data: items,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getCategories(_req, res, next) {
  try {
    const db = await getDB();
    const categories = db.categories.map((cat) => ({
      ...cat,
      productCount: db.products.filter((p) => p.category === cat.id).length,
    }));
    return res.json({
      status: 200,
      data: categories,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getFeaturedCatalog(_req, res, next) {
  try {
    const db = await getDB();
    const featuredProducts = db.products.filter((p) => p.isFeatured).slice(0, 6);
    const showcaseByRoom = db.categories.map((cat) => ({
      category: cat,
      products: db.products.filter((p) => p.category === cat.id).slice(0, 3),
    }));

    return res.json({
      status: 200,
      data: {
        featuredProducts,
        showcaseByRoom,
        collections: db.collections,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const db = await getDB();
    const { id } = req.params;
    const product = db.products.find((p) => p._id === id || p.sku === id);

    if (!product) {
      return res.status(404).json({
        status: 404,
        message: 'Không tìm thấy tuyệt tác nội thất yêu cầu.',
      });
    }

    const sameCategory = db.products.filter(
      (p) => p._id !== product._id && p.category === product.category
    );
    const sameCollection = db.products.filter(
      (p) =>
        p._id !== product._id &&
        p.category !== product.category &&
        p.collection === product.collection
    );
    const relatedProducts = [...sameCategory, ...sameCollection].slice(0, 4);

    return res.json({
      status: 200,
      data: product,
      relatedProducts,
    });
  } catch (err) {
    return next(err);
  }
}

export async function searchProductsQuick(req, res, next) {
  try {
    const db = await getDB();
    const keyword = req.params.keyword || req.query.q || '';
    const kw = normalizeText(keyword);

    const matches = !kw
      ? []
      : db.products
          .filter((p) => {
            const haystack = normalizeText(
              `${p.title} ${p.sku} ${p.categoryName} ${p.collectionName} ${p.material}`
            );
            return haystack.includes(kw);
          })
          .slice(0, 8);

    return res.json({
      status: 200,
      data: matches,
    });
  } catch (err) {
    return next(err);
  }
}

export async function addProductReview(req, res, next) {
  try {
    const { id } = req.params;
    const { rating = 5, comment = '', role = 'Khách hàng HAL Maison' } = req.body;
    const cleanComment = String(comment).trim();
    const numRating = Math.min(5, Math.max(1, Number(rating) || 5));

    if (!cleanComment) {
      return res.status(400).json({
        status: 400,
        message: 'Vui lòng nhập nội dung đánh giá sản phẩm.',
      });
    }

    const updated = await updateDB((db) => {
      const product = db.products.find((p) => p._id === id);
      if (!product) return null;

      const user = db.users.find((u) => u._id === req.user?.sub);
      const authorName = user?.name || user?.username || 'Khách hàng VIP';

      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(
        now.getMonth() + 1
      ).padStart(2, '0')}/${now.getFullYear()}`;

      const newReview = {
        id: `rev-${Date.now().toString(36)}`,
        author: authorName,
        role: String(role).trim() || user?.membershipTier || 'Khách hàng HAL Maison',
        rating: numRating,
        date: dateStr,
        comment: cleanComment,
      };

      product.reviews = [newReview, ...(product.reviews || [])];
      const prevCount = Number(product.reviewCount) || 0;
      const prevAvg = Number(product.rating) || 5;
      const nextCount = prevCount + 1;
      product.reviewCount = nextCount;
      product.rating = Number(((prevAvg * prevCount + numRating) / nextCount).toFixed(1));
      return product;
    });

    if (!updated) {
      return res.status(404).json({
        status: 404,
        message: 'Không tìm thấy sản phẩm để đánh giá.',
      });
    }

    return res.status(201).json({
      status: 201,
      message: 'Cảm ơn quý khách đã chia sẻ cảm nhận về sản phẩm.',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const payload = req.body || {};
    if (!payload.title || !payload.category || !payload.price) {
      return res.status(400).json({
        status: 400,
        message: 'Vui lòng nhập đầy đủ tên sản phẩm, danh mục và giá bán.',
      });
    }

    const created = await updateDB((db) => {
      const cat = db.categories.find((c) => c.id === payload.category);
      const col = db.collections.find((c) => c.id === payload.collection);
      const newItem = {
        _id: `furn-${Date.now().toString(36)}`,
        sku: payload.sku || `HM-NEW-${Math.floor(100 + Math.random() * 900)}`,
        title: String(payload.title).trim(),
        category: payload.category,
        categoryName: cat?.name || 'Nội Thất Cao Cấp',
        subCategory: payload.subCategory || cat?.subCategories?.[0]?.id || 'sofa-cao-cap',
        collection: payload.collection || 'milano-heritage',
        collectionName: col?.title || 'Milano Heritage 2026',
        designer: payload.designer || 'Studio HAL Milano',
        origin: payload.origin || 'Milan, Italia',
        material: payload.material || 'Gỗ Óc Chó Bắc Mỹ & Da Bò Ý Tự Nhiên',
        dimensions: payload.dimensions || 'Tiêu chuẩn Bespoke',
        warranty: payload.warranty || 'Bảo hành 5 năm chính hãng',
        leadTime: payload.leadTime || 'Giao & lắp đặt trong 3 - 5 ngày',
        price: Number(payload.price),
        originalPrice: payload.originalPrice ? Number(payload.originalPrice) : null,
        variants:
          Array.isArray(payload.variants) && payload.variants.length > 0
            ? payload.variants
            : ['Phiên bản Tiêu Chuẩn Showroom'],
        img:
          Array.isArray(payload.img) && payload.img.length > 0
            ? payload.img
            : ['/images/furniture/hero-living.jpg'],
        warehouse: Number(payload.warehouse ?? 5),
        rating: 5.0,
        reviewCount: 1,
        isFeatured: Boolean(payload.isFeatured),
        isNewArrival: true,
        description: payload.description || 'Tuyệt tác nội thất chế tác thủ công từ HAL MAISON.',
        highlights:
          Array.isArray(payload.highlights) && payload.highlights.length > 0
            ? payload.highlights
            : ['Chế tác thủ công chuẩn châu Âu', 'Giao lắp White-Glove tận nơi'],
        reviews: [],
      };
      db.products.unshift(newItem);
      return newItem;
    });

    return res.status(201).json({
      status: 201,
      message: 'Đã thêm sản phẩm nội thất mới vào danh mục.',
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const payload = req.body || {};

    const updated = await updateDB((db) => {
      const idx = db.products.findIndex((p) => p._id === id);
      if (idx === -1) return null;
      const current = db.products[idx];
      const cat = payload.category
        ? db.categories.find((c) => c.id === payload.category)
        : null;
      const col = payload.collection
        ? db.collections.find((c) => c.id === payload.collection)
        : null;
      db.products[idx] = {
        ...current,
        ...payload,
        _id: current._id,
        categoryName: cat ? cat.name : current.categoryName,
        collectionName: col ? col.title : current.collectionName,
        price: payload.price !== undefined ? Number(payload.price) : current.price,
        originalPrice:
          payload.originalPrice !== undefined
            ? payload.originalPrice
              ? Number(payload.originalPrice)
              : null
            : current.originalPrice,
        warehouse:
          payload.warehouse !== undefined ? Number(payload.warehouse) : current.warehouse,
      };
      return db.products[idx];
    });

    if (!updated) {
      return res.status(404).json({
        status: 404,
        message: 'Không tìm thấy sản phẩm cần cập nhật.',
      });
    }

    return res.json({
      status: 200,
      message: 'Cập nhật sản phẩm thành công.',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    const removed = await updateDB((db) => {
      const idx = db.products.findIndex((p) => p._id === id);
      if (idx === -1) return false;
      db.products.splice(idx, 1);
      return true;
    });

    if (!removed) {
      return res.status(404).json({
        status: 404,
        message: 'Không tìm thấy sản phẩm cần xóa.',
      });
    }

    return res.json({
      status: 200,
      message: 'Đã xóa sản phẩm khỏi danh mục.',
    });
  } catch (err) {
    return next(err);
  }
}
