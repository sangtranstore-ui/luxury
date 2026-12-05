import { db } from './firebase-config.js';
import { collection, doc, getDoc, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const DEFAULT_STORE_CATEGORIES = [
  { slug: 'quan-ao', name: 'Quần áo', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800' },
  { slug: 'giay-dep', name: 'Giày dép', image: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=800' },
  { slug: 'tui-xach', name: 'Túi xách', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800' },
  { slug: 'nuoc-hoa', name: 'Nước hoa', image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800' },
  { slug: 'dong-ho', name: 'Đồng hồ', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800' },
  { slug: 'phu-kien', name: 'Phụ kiện khác', image: 'https://images.unsplash.com/photo-1611923134239-b9be5816e23c?w=800' }
];

export const FALLBACK_CATEGORY_IMAGE = 'https://images.unsplash.com/photo-1611923134239-b9be5816e23c?w=800';

export async function loadStoreHeaderData({ includeHomeLink = true, maxNavItems = 6 } = {}) {
  const map = new Map(DEFAULT_STORE_CATEGORIES.map(c => [c.slug, { ...c }]));
  let storeSettings = null;

  try {
    const [catSnap, cfgSnap] = await Promise.all([
      getDocs(collection(db, 'fashion_categories')),
      getDoc(doc(db, 'fashion_store_settings', 'main'))
    ]);

    catSnap.forEach((d) => {
      const data = d.data();
      const slug = (data.slug || d.id || '').trim();
      if (!slug) return;
      const prev = map.get(slug) || { slug, name: slug, image: FALLBACK_CATEGORY_IMAGE };
      map.set(slug, {
        slug,
        name: (data.name || prev.name).trim(),
        image: (data.image || prev.image || FALLBACK_CATEGORY_IMAGE).trim()
      });
    });

    if (cfgSnap.exists()) {
      storeSettings = cfgSnap.data();
      if (storeSettings.storeName) {
        const cleanName = String(storeSettings.storeName).trim();
        const logoEl = document.querySelector('.navbar .logo');
        if (logoEl) logoEl.textContent = cleanName;
      }
    }
  } catch (err) {
    console.warn("Không đồng bộ được header/danh mục từ Firestore:", err);
  }

  const categories = Array.from(map.values());
  const navUl = document.querySelector('.navbar ul.nav-links');
  if (navUl) {
    const homeLi = includeHomeLink ? `<li><a href="index.html">Trang chủ</a></li>` : '';
    const catLis = categories
      .slice(0, maxNavItems)
      .map((c) => `<li><a href="san-pham.html?cat=${encodeURIComponent(c.slug)}">${c.name}</a></li>`)
      .join('');

    navUl.innerHTML = `${homeLi}<li><a href="san-pham.html">Tất cả</a></li>${catLis}`;
  }

  return { categories, storeSettings };
}