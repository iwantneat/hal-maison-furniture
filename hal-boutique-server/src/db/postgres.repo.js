import { getPgPool, waitForPostgres, applySchemaDDL } from './pool.js';
import { createInitialDatabase } from '../data/seedData.js';

let pgReadyPromise = null;

function toNum(v, fallback = 0) {
  if (v === null || v === undefined) return fallback;
  const n = Number(v);
  return Number.isNaN(n) ? fallback : n;
}

export async function loadDatabaseFromPg(queryable) {
  const [
    catRes,
    colRes,
    prodRes,
    revRes,
    usrRes,
    vouRes,
    ordRes,
    ordItemsRes,
    consRes,
    artRes,
    srRes,
  ] = await Promise.all([
    queryable.query('SELECT * FROM categories ORDER BY sort_order ASC, id ASC'),
    queryable.query('SELECT * FROM collections ORDER BY sort_order ASC, id ASC'),
    queryable.query('SELECT * FROM products ORDER BY created_at DESC, id ASC'),
    queryable.query(
      'SELECT * FROM product_reviews ORDER BY product_id ASC, sort_order ASC, created_at DESC'
    ),
    queryable.query('SELECT * FROM users ORDER BY created_at ASC, id ASC'),
    queryable.query('SELECT * FROM vouchers ORDER BY created_at DESC, code ASC'),
    queryable.query('SELECT * FROM orders ORDER BY created_at DESC, id DESC'),
    queryable.query('SELECT * FROM order_items ORDER BY id ASC'),
    queryable.query('SELECT * FROM consultations ORDER BY created_at DESC, id DESC'),
    queryable.query('SELECT * FROM articles ORDER BY sort_order ASC, created_at DESC'),
    queryable.query('SELECT * FROM showrooms ORDER BY sort_order ASC, id ASC'),
  ]);

  const reviewsByProduct = new Map();
  for (const r of revRes.rows) {
    if (!reviewsByProduct.has(r.product_id)) reviewsByProduct.set(r.product_id, []);
    reviewsByProduct.get(r.product_id).push({
      id: r.id,
      author: r.author,
      role: r.role_label || '',
      rating: toNum(r.rating, 5),
      date: r.review_date || '',
      comment: r.comment,
    });
  }

  const itemsByOrder = new Map();
  for (const it of ordItemsRes.rows) {
    if (!itemsByOrder.has(it.order_id)) itemsByOrder.set(it.order_id, []);
    itemsByOrder.get(it.order_id).push({
      id: it.product_id,
      sku: it.sku || '',
      category: it.category || '',
      title: it.title,
      img: it.img || '',
      variant: it.variant || 'Tiêu chuẩn',
      price: toNum(it.price),
      quantity: toNum(it.quantity, 1),
      subtotal: toNum(it.subtotal),
    });
  }

  return {
    meta: {
      brand: 'HAL MAISON',
      engine: 'PostgreSQL',
      version: '2.2.0',
    },
    categories: catRes.rows.map((c) => ({
      id: c.id,
      name: c.name,
      subtitle: c.subtitle || '',
      description: c.description || '',
      banner: c.banner || '',
      subCategories: Array.isArray(c.sub_categories) ? c.sub_categories : [],
    })),
    collections: colRes.rows.map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: c.subtitle || '',
      description: c.description || '',
      img: c.img || '',
      url: c.url || '',
    })),
    products: prodRes.rows.map((p) => ({
      _id: p.id,
      sku: p.sku,
      title: p.title,
      category: p.category_id,
      categoryName: p.category_name,
      subCategory: p.sub_category || '',
      collection: p.collection_id || '',
      collectionName: p.collection_name || '',
      designer: p.designer || '',
      origin: p.origin || '',
      material: p.material || '',
      dimensions: p.dimensions || '',
      warranty: p.warranty || '',
      leadTime: p.lead_time || '',
      price: toNum(p.price),
      originalPrice: p.original_price !== null ? toNum(p.original_price) : null,
      variants: Array.isArray(p.variants) ? p.variants : [],
      img: Array.isArray(p.img) ? p.img : [],
      warehouse: toNum(p.warehouse),
      rating: toNum(p.rating, 5.0),
      reviewCount: toNum(p.review_count, 0),
      isFeatured: Boolean(p.is_featured),
      isNewArrival: Boolean(p.is_new_arrival),
      description: p.description || '',
      highlights: Array.isArray(p.highlights) ? p.highlights : [],
      reviews: reviewsByProduct.get(p.id) || [],
    })),
    users: usrRes.rows.map((u) => ({
      _id: u.id,
      username: u.username,
      password: u.password_hash,
      name: u.name || '',
      sex: u.sex || 'male',
      birthday: u.birthday || '',
      email: u.email || '',
      phoneNumber: u.phone_number || '',
      address: u.address || '',
      avatar: u.avatar || '',
      role: u.role || 'user',
      membershipTier: u.membership_tier || 'Maison Member',
      createdAt: u.created_at ? new Date(u.created_at).toISOString() : '',
    })),
    vouchers: vouRes.rows.map((v) => ({
      code: v.code,
      description: v.description || '',
      discountType: v.discount_type || 'percent',
      value: toNum(v.value),
      maxDiscount: toNum(v.max_discount),
      minOrder: toNum(v.min_order),
      isActive: Boolean(v.is_active),
    })),
    orders: ordRes.rows.map((o) => ({
      _id: o.id,
      userId: o.user_id || 'guest',
      customerName: o.customer_name,
      customerPhone: o.customer_phone || '',
      customerEmail: o.customer_email || '',
      address: o.address,
      note: o.note || '',
      orderDay: o.order_day || '',
      createdAt: o.created_at ? new Date(o.created_at).toISOString() : '',
      deliveryDate: o.delivery_date || null,
      orderStatus: o.order_status || 'pending',
      paymentMethod: o.payment_method || 'cod_deposit',
      paymentStatus: o.payment_status || 'deposit_pending',
      deliveryService: o.delivery_service || 'white_glove',
      voucherCode: o.voucher_code || null,
      subtotal: toNum(o.subtotal),
      discountAmount: toNum(o.discount_amount),
      totalOrder: toNum(o.total_order),
      adminNote: o.admin_note || '',
      items: itemsByOrder.get(o.id) || [],
    })),
    consultations: consRes.rows.map((c) => ({
      _id: c.id,
      userId: c.user_id || null,
      fullName: c.full_name,
      phone: c.phone,
      email: c.email || '',
      showroomId: c.showroom_id || 'sr-hcm',
      spaceType: c.space_type || '',
      budgetRange: c.budget_range || '',
      preferredDate: c.preferred_date || '',
      message: c.message || '',
      status: c.status || 'new',
      assignedArchitect: c.assigned_architect || '',
      adminNotes: c.admin_notes || '',
      createdAt: c.created_at ? new Date(c.created_at).toISOString() : '',
    })),
    articles: artRes.rows.map((a) => ({
      id: a.id,
      category: a.category || '',
      title: a.title,
      date: a.publish_date || '',
      readTime: a.read_time || '',
      featured: Boolean(a.featured),
      img: a.img || '',
      excerpt: a.excerpt || '',
      content: Array.isArray(a.content) ? a.content : [],
    })),
    showrooms: srRes.rows.map((s) => ({
      id: s.id,
      city: s.city || '',
      name: s.name,
      badge: s.badge || '',
      address: s.address || '',
      phone: s.phone || '',
      hotline: s.hotline || '',
      hours: s.hours || '',
      img: s.img || '',
      features: Array.isArray(s.features) ? s.features : [],
    })),
  };
}

async function upsertProductWithReviews(client, p) {
  await client.query(
    `INSERT INTO products (
      id, sku, title, category_id, category_name, sub_category,
      collection_id, collection_name, designer, origin, material,
      dimensions, warranty, lead_time, price, original_price,
      variants, img, warehouse, rating, review_count,
      is_featured, is_new_arrival, description, highlights, updated_at
    ) VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,
      $17::jsonb,$18::jsonb,$19,$20,$21,$22,$23,$24,$25::jsonb, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      sku = EXCLUDED.sku,
      title = EXCLUDED.title,
      category_id = EXCLUDED.category_id,
      category_name = EXCLUDED.category_name,
      sub_category = EXCLUDED.sub_category,
      collection_id = EXCLUDED.collection_id,
      collection_name = EXCLUDED.collection_name,
      designer = EXCLUDED.designer,
      origin = EXCLUDED.origin,
      material = EXCLUDED.material,
      dimensions = EXCLUDED.dimensions,
      warranty = EXCLUDED.warranty,
      lead_time = EXCLUDED.lead_time,
      price = EXCLUDED.price,
      original_price = EXCLUDED.original_price,
      variants = EXCLUDED.variants,
      img = EXCLUDED.img,
      warehouse = EXCLUDED.warehouse,
      rating = EXCLUDED.rating,
      review_count = EXCLUDED.review_count,
      is_featured = EXCLUDED.is_featured,
      is_new_arrival = EXCLUDED.is_new_arrival,
      description = EXCLUDED.description,
      highlights = EXCLUDED.highlights,
      updated_at = NOW()`,
    [
      p._id,
      p.sku,
      p.title,
      p.category,
      p.categoryName || 'Nội Thất Cao Cấp',
      p.subCategory || '',
      p.collection || '',
      p.collectionName || '',
      p.designer || '',
      p.origin || '',
      p.material || '',
      p.dimensions || '',
      p.warranty || '',
      p.leadTime || '',
      Number(p.price) || 0,
      p.originalPrice !== null && p.originalPrice !== undefined
        ? Number(p.originalPrice)
        : null,
      JSON.stringify(p.variants || []),
      JSON.stringify(p.img || []),
      Number(p.warehouse) || 0,
      Number(p.rating) || 5.0,
      Number(p.reviewCount) || 0,
      Boolean(p.isFeatured),
      Boolean(p.isNewArrival),
      p.description || '',
      JSON.stringify(p.highlights || []),
    ]
  );

  await client.query('DELETE FROM product_reviews WHERE product_id = $1', [p._id]);
  const reviews = p.reviews || [];
  for (let i = 0; i < reviews.length; i++) {
    const rev = reviews[i];
    await client.query(
      `INSERT INTO product_reviews (id, product_id, author, role_label, rating, review_date, comment, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (id) DO UPDATE SET
         author = EXCLUDED.author,
         role_label = EXCLUDED.role_label,
         rating = EXCLUDED.rating,
         review_date = EXCLUDED.review_date,
         comment = EXCLUDED.comment,
         sort_order = EXCLUDED.sort_order`,
      [
        rev.id || `rev-${p._id}-${i}`,
        p._id,
        rev.author || 'Khách hàng VIP',
        rev.role || '',
        Math.min(5, Math.max(1, Number(rev.rating) || 5)),
        rev.date || '',
        rev.comment || '',
        i,
      ]
    );
  }
}

async function upsertOrderWithItems(client, o) {
  await client.query(
    `INSERT INTO orders (
      id, user_id, customer_name, customer_phone, customer_email,
      address, note, order_day, delivery_date, order_status,
      payment_method, payment_status, delivery_service, voucher_code,
      subtotal, discount_amount, total_order, admin_note, created_at
    ) VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19
    )
    ON CONFLICT (id) DO UPDATE SET
      order_status = EXCLUDED.order_status,
      delivery_date = EXCLUDED.delivery_date,
      payment_status = EXCLUDED.payment_status,
      admin_note = EXCLUDED.admin_note,
      total_order = EXCLUDED.total_order`,
    [
      o._id,
      o.userId || 'guest',
      o.customerName || 'Khách hàng VIP',
      o.customerPhone || '',
      o.customerEmail || '',
      o.address || '',
      o.note || '',
      o.orderDay || '',
      o.deliveryDate || null,
      o.orderStatus || 'pending',
      o.paymentMethod || 'cod_deposit',
      o.paymentStatus || 'deposit_pending',
      o.deliveryService || 'white_glove',
      o.voucherCode || null,
      Number(o.subtotal ?? o.totalOrder ?? 0),
      Number(o.discountAmount || 0),
      Number(o.totalOrder ?? o.totalOder ?? 0),
      o.adminNote || '',
      o.createdAt ? new Date(o.createdAt) : new Date(),
    ]
  );

  await client.query('DELETE FROM order_items WHERE order_id = $1', [o._id]);
  for (const it of o.items || []) {
    await client.query(
      `INSERT INTO order_items (
        order_id, product_id, sku, category, title, img, variant, price, quantity, subtotal
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        o._id,
        it.id || '',
        it.sku || '',
        it.category || '',
        it.title || '',
        it.img || '',
        it.variant || 'Tiêu chuẩn',
        Number(it.price) || 0,
        Number(it.quantity) || 1,
        Number(it.subtotal || (it.price || 0) * (it.quantity || 1)),
      ]
    );
  }
}

export async function seedFullDatabaseToPg(client, initialDb) {
  await client.query(`
    TRUNCATE TABLE
      order_items, orders, product_reviews, products,
      consultations, vouchers, articles, showrooms,
      collections, categories, users
    RESTART IDENTITY CASCADE
  `);

  for (let i = 0; i < initialDb.categories.length; i++) {
    const c = initialDb.categories[i];
    await client.query(
      `INSERT INTO categories (id, name, subtitle, description, banner, sub_categories, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7)`,
      [
        c.id,
        c.name,
        c.subtitle || '',
        c.description || '',
        c.banner || '',
        JSON.stringify(c.subCategories || []),
        i,
      ]
    );
  }

  for (let i = 0; i < initialDb.collections.length; i++) {
    const col = initialDb.collections[i];
    await client.query(
      `INSERT INTO collections (id, title, subtitle, description, img, url, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [col.id, col.title, col.subtitle || '', col.description || '', col.img || '', col.url || '', i]
    );
  }

  for (const p of initialDb.products) {
    await upsertProductWithReviews(client, p);
  }

  for (const u of initialDb.users) {
    await client.query(
      `INSERT INTO users (
        id, username, password_hash, name, sex, birthday, email,
        phone_number, address, avatar, role, membership_tier
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        u._id,
        u.username,
        u.password,
        u.name || '',
        u.sex || 'male',
        u.birthday || '',
        u.email || '',
        u.phoneNumber || '',
        u.address || '',
        u.avatar || '',
        u.role || 'user',
        u.membershipTier || 'Maison Member',
      ]
    );
  }

  for (const v of initialDb.vouchers) {
    await client.query(
      `INSERT INTO vouchers (code, description, discount_type, value, max_discount, min_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        v.code,
        v.description || '',
        v.discountType || 'percent',
        Number(v.value) || 0,
        Number(v.maxDiscount) || 0,
        Number(v.minOrder) || 0,
        v.isActive !== false,
      ]
    );
  }

  for (const o of initialDb.orders) {
    await upsertOrderWithItems(client, o);
  }

  for (const c of initialDb.consultations || []) {
    await client.query(
      `INSERT INTO consultations (
        id, user_id, full_name, phone, email, showroom_id, space_type,
        budget_range, preferred_date, message, status, assigned_architect, admin_notes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        c._id,
        c.userId || null,
        c.fullName,
        c.phone,
        c.email || '',
        c.showroomId || 'sr-hcm',
        c.spaceType || '',
        c.budgetRange || '',
        c.preferredDate || '',
        c.message || '',
        c.status || 'new',
        c.assignedArchitect || '',
        c.adminNotes || '',
      ]
    );
  }

  for (let i = 0; i < initialDb.articles.length; i++) {
    const a = initialDb.articles[i];
    await client.query(
      `INSERT INTO articles (id, category, title, publish_date, read_time, featured, img, excerpt, content, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10)`,
      [
        a.id,
        a.category || '',
        a.title,
        a.date || '',
        a.readTime || '',
        Boolean(a.featured),
        a.img || '',
        a.excerpt || '',
        JSON.stringify(a.content || []),
        i,
      ]
    );
  }

  for (let i = 0; i < initialDb.showrooms.length; i++) {
    const s = initialDb.showrooms[i];
    await client.query(
      `INSERT INTO showrooms (id, city, name, badge, address, phone, hotline, hours, img, features, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11)`,
      [
        s.id,
        s.city || '',
        s.name,
        s.badge || '',
        s.address || '',
        s.phone || '',
        s.hotline || '',
        s.hours || '',
        s.img || '',
        JSON.stringify(s.features || []),
        i,
      ]
    );
  }
}

async function syncDiffToPostgres(client, before, after) {
  const changed = (a, b) => JSON.stringify(a) !== JSON.stringify(b);

  // 1. Products & Reviews
  const beforeProds = new Map(before.products.map((p) => [p._id, p]));
  const afterProdIds = new Set(after.products.map((p) => p._id));
  for (const oldId of beforeProds.keys()) {
    if (!afterProdIds.has(oldId)) {
      await client.query('DELETE FROM products WHERE id = $1', [oldId]);
    }
  }
  for (const p of after.products) {
    if (!beforeProds.has(p._id) || changed(beforeProds.get(p._id), p)) {
      await upsertProductWithReviews(client, p);
    }
  }

  // 2. Users
  const beforeUsers = new Map(before.users.map((u) => [u._id, u]));
  const afterUserIds = new Set(after.users.map((u) => u._id));
  for (const oldId of beforeUsers.keys()) {
    if (!afterUserIds.has(oldId)) {
      await client.query('DELETE FROM users WHERE id = $1', [oldId]);
    }
  }
  for (const u of after.users) {
    if (!beforeUsers.has(u._id) || changed(beforeUsers.get(u._id), u)) {
      await client.query(
        `INSERT INTO users (
          id, username, password_hash, name, sex, birthday, email,
          phone_number, address, avatar, role, membership_tier
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
        ON CONFLICT (id) DO UPDATE SET
          username = EXCLUDED.username,
          password_hash = EXCLUDED.password_hash,
          name = EXCLUDED.name,
          sex = EXCLUDED.sex,
          birthday = EXCLUDED.birthday,
          email = EXCLUDED.email,
          phone_number = EXCLUDED.phone_number,
          address = EXCLUDED.address,
          avatar = EXCLUDED.avatar,
          role = EXCLUDED.role,
          membership_tier = EXCLUDED.membership_tier`,
        [
          u._id,
          u.username,
          u.password,
          u.name || '',
          u.sex || 'male',
          u.birthday || '',
          u.email || '',
          u.phoneNumber || '',
          u.address || '',
          u.avatar || '',
          u.role || 'user',
          u.membershipTier || 'Maison Member',
        ]
      );
    }
  }

  // 3. Vouchers
  const beforeVouchers = new Map(before.vouchers.map((v) => [v.code, v]));
  const afterVoucherCodes = new Set(after.vouchers.map((v) => v.code));
  for (const oldCode of beforeVouchers.keys()) {
    if (!afterVoucherCodes.has(oldCode)) {
      await client.query('DELETE FROM vouchers WHERE code = $1', [oldCode]);
    }
  }
  for (const v of after.vouchers) {
    if (!beforeVouchers.has(v.code) || changed(beforeVouchers.get(v.code), v)) {
      await client.query(
        `INSERT INTO vouchers (code, description, discount_type, value, max_discount, min_order, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (code) DO UPDATE SET
           description = EXCLUDED.description,
           discount_type = EXCLUDED.discount_type,
           value = EXCLUDED.value,
           max_discount = EXCLUDED.max_discount,
           min_order = EXCLUDED.min_order,
           is_active = EXCLUDED.is_active`,
        [
          v.code,
          v.description || '',
          v.discountType || 'percent',
          Number(v.value) || 0,
          Number(v.maxDiscount) || 0,
          Number(v.minOrder) || 0,
          v.isActive !== false,
        ]
      );
    }
  }

  // 4. Orders & Order Items
  const beforeOrders = new Map(before.orders.map((o) => [o._id, o]));
  const afterOrderIds = new Set(after.orders.map((o) => o._id));
  for (const oldId of beforeOrders.keys()) {
    if (!afterOrderIds.has(oldId)) {
      await client.query('DELETE FROM orders WHERE id = $1', [oldId]);
    }
  }
  for (const o of after.orders) {
    if (!beforeOrders.has(o._id) || changed(beforeOrders.get(o._id), o)) {
      await upsertOrderWithItems(client, o);
    }
  }

  // 5. Consultations
  const beforeConsults = new Map(before.consultations.map((c) => [c._id, c]));
  const afterConsultIds = new Set(after.consultations.map((c) => c._id));
  for (const oldId of beforeConsults.keys()) {
    if (!afterConsultIds.has(oldId)) {
      await client.query('DELETE FROM consultations WHERE id = $1', [oldId]);
    }
  }
  for (const c of after.consultations) {
    if (!beforeConsults.has(c._id) || changed(beforeConsults.get(c._id), c)) {
      await client.query(
        `INSERT INTO consultations (
          id, user_id, full_name, phone, email, showroom_id, space_type,
          budget_range, preferred_date, message, status, assigned_architect, admin_notes, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
        ON CONFLICT (id) DO UPDATE SET
          status = EXCLUDED.status,
          assigned_architect = EXCLUDED.assigned_architect,
          admin_notes = EXCLUDED.admin_notes,
          preferred_date = EXCLUDED.preferred_date`,
        [
          c._id,
          c.userId || null,
          c.fullName,
          c.phone,
          c.email || '',
          c.showroomId || 'sr-hcm',
          c.spaceType || '',
          c.budgetRange || '',
          c.preferredDate || '',
          c.message || '',
          c.status || 'new',
          c.assignedArchitect || '',
          c.adminNotes || '',
          c.createdAt ? new Date(c.createdAt) : new Date(),
        ]
      );
    }
  }

  // 6. Articles
  const beforeArts = new Map(before.articles.map((a) => [a.id, a]));
  const afterArtIds = new Set(after.articles.map((a) => a.id));
  for (const oldId of beforeArts.keys()) {
    if (!afterArtIds.has(oldId)) {
      await client.query('DELETE FROM articles WHERE id = $1', [oldId]);
    }
  }
  for (let i = 0; i < after.articles.length; i++) {
    const a = after.articles[i];
    if (!beforeArts.has(a.id) || changed(beforeArts.get(a.id), a)) {
      await client.query(
        `INSERT INTO articles (id, category, title, publish_date, read_time, featured, img, excerpt, content, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10)
         ON CONFLICT (id) DO UPDATE SET
           category = EXCLUDED.category,
           title = EXCLUDED.title,
           publish_date = EXCLUDED.publish_date,
           read_time = EXCLUDED.read_time,
           featured = EXCLUDED.featured,
           img = EXCLUDED.img,
           excerpt = EXCLUDED.excerpt,
           content = EXCLUDED.content,
           sort_order = EXCLUDED.sort_order`,
        [
          a.id,
          a.category || '',
          a.title,
          a.date || '',
          a.readTime || '',
          Boolean(a.featured),
          a.img || '',
          a.excerpt || '',
          JSON.stringify(a.content || []),
          i,
        ]
      );
    }
  }
}

export async function ensurePostgresInitialized() {
  if (!pgReadyPromise) {
    pgReadyPromise = (async () => {
      await waitForPostgres();
      const pool = getPgPool();
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query('SELECT pg_advisory_xact_lock(88202612)');
        await applySchemaDDL(client);
        const countRes = await client.query(
          'SELECT COUNT(*)::int AS total FROM categories'
        );
        if (countRes.rows[0].total === 0) {
          console.log(
            '[HAL MAISON PostgreSQL] Khởi tạo dữ liệu mẫu lần đầu vào PostgreSQL...'
          );
          await seedFullDatabaseToPg(client, createInitialDatabase());
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        pgReadyPromise = null;
        throw err;
      } finally {
        client.release();
      }
    })();
  }
  return pgReadyPromise;
}

export async function getDBFromPostgres() {
  await ensurePostgresInitialized();
  return loadDatabaseFromPg(getPgPool());
}

export async function updateDBInPostgres(mutator) {
  await ensurePostgresInitialized();
  const pool = getPgPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(88202612)');
    const current = await loadDatabaseFromPg(client);
    const beforeSnapshot = structuredClone(current);
    const result = await mutator(current);
    await syncDiffToPostgres(client, beforeSnapshot, current);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function resetPostgresDatabase() {
  await waitForPostgres();
  const pool = getPgPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(88202612)');
    await applySchemaDDL(client);
    const initial = createInitialDatabase();
    await seedFullDatabaseToPg(client, initial);
    await client.query('COMMIT');
    return initial;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
