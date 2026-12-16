/* ==========================================================================
   U-LOOP - Main Interactive Script (Vanilla JS)
   Mock Marketplace, Real-time Search/Filter/Sort, Post/Detail/Verify Modals
   ========================================================================== */

const STORAGE_KEY_PRODUCTS = "uloop_products_v3";
const STORAGE_KEY_VERIFIED = "uloop_verified_user_v1";

let allProducts = [];
let activeCategory = "all";
let searchQuery = "";
let sortOption = "newest";
let uploadedImageDataUrl = "";
let verifyCardDataUrl = "";
let reopenPostAfterVerify = false;

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initHeroCarousel();
  loadProducts();
  initMarketplaceControls();
  initPostProductModal();
  initVerifyModal();
  initEventModal();
  initGlobalModalClose();
  renderProducts();
});

/* ================= CATEGORY FALLBACK ICON & STUDENT CARD SVG ================= */
function getCategoryFallbackSvg(category) {
  switch (category) {
    case "Sách và giáo trình":
      return `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`;
    case "Đồ dùng học tập":
      return `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
    case "Đồ điện tử":
      return `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>`;
    case "Quần áo":
      return `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"></path></svg>`;
    case "Đồ dùng sinh hoạt":
    default:
      return `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`;
  }
}

function buildFallbackMediaHtml(category) {
  return `
    <div class="product-media-fallback">
      <div class="product-media-fallback__icon">${getCategoryFallbackSvg(category)}</div>
      <span class="product-media-fallback__label">${escapeHtml(category)}</span>
    </div>
  `;
}

function attachImageFallbacks(rootEl) {
  if (!rootEl) return;
  rootEl.querySelectorAll("img[data-fallback-category]").forEach((img) => {
    img.addEventListener("error", () => {
      const cat = img.dataset.fallbackCategory || "Đồ dùng sinh hoạt";
      const wrapper = document.createElement("div");
      wrapper.innerHTML = buildFallbackMediaHtml(cat).trim();
      if (wrapper.firstElementChild) {
        img.replaceWith(wrapper.firstElementChild);
      }
    });
  });
}

function createSampleStudentCardSvg(studentId, fullName) {
  const safeId = escapeXml(studentId || "23041286");
  const safeName = escapeXml(fullName || "Nguyễn Minh Anh");
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 250" width="420" height="250">
      <rect width="420" height="250" rx="18" fill="#faf8f2" stroke="#498a44" stroke-width="4"/>
      <rect width="420" height="58" rx="14" fill="#22462b"/>
      <text x="24" y="28" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#b7e5ad">ĐẠI HỌC QUỐC GIA HÀ NỘI</text>
      <text x="24" y="47" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#ffffff">TRƯỜNG ĐẠI HỌC NGOẠI NGỮ (ULIS)</text>
      <rect x="26" y="78" width="92" height="118" rx="10" fill="#e8f3e4" stroke="#498a44" stroke-width="2.5"/>
      <circle cx="72" cy="118" r="22" fill="#6da364"/>
      <path d="M40 182c4-22 18-32 32-32s28 10 32 32" fill="#6da364"/>
      <text x="138" y="98" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#498a44">THẺ SINH VIÊN • DEMO</text>
      <text x="138" y="128" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#213526">${safeName}</text>
      <text x="138" y="154" font-family="Arial, sans-serif" font-size="14" fill="#4a5d4e">MSV: ${safeId}</text>
      <text x="138" y="178" font-family="Arial, sans-serif" font-size="13" fill="#4a5d4e">Đơn vị: Sinh viên ULIS - VNU</text>
      <rect x="138" y="196" width="150" height="26" rx="13" fill="#e4f5e9"/>
      <text x="213" y="213" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#1f6b3a">HỢP LỆ • U-LOOP VERIFY</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/* ================= INITIAL_PRODUCTS (10 SẢN PHẨM SINH VIÊN ULIS - ẢNH THẬT UNSPLASH) ================= */
const INITIAL_PRODUCTS = [
  {
    id: "prod-1",
    name: "Giáo trình Boya Chinese Sơ cấp 1 (Kèm ghi chú & file nghe)",
    category: "Sách và giáo trình",
    price: 65000,
    condition: "Mới 95%",
    description:
      "Sách giữ rất cẩn thận, bọc nilon sẵn, có note từ vựng gọn gàng bằng bút chì. Phù hợp cho các bạn K59 khoa Ngôn ngữ & Văn hóa Trung Quốc.",
    seller: "Nguyễn Minh Anh",
    sellerMajor: "K58 • Ngôn ngữ Trung",
    verified: true,
    rating: 4.9,
    reviewsCount: 12,
    reviews: [
      { buyer: "Trần Lan Phương (K59)", stars: 5, comment: "Sách còn rất mới, chị giao ngay cổng B2 rất đúng giờ và nhiệt tình!" },
      { buyer: "Lê Minh Quân (K58)", stars: 5, comment: "Giá mềm hơn mua mới nhiều, còn tặng thêm bộ flashcard." },
    ],
    contact: {
      phone: "0984 215 608 (Zalo)",
      facebook: "fb.com/minhanh.ulis",
      meetup: "Cổng chính ULIS / Giảng đường B2 (Phạm Văn Đồng)",
    },
    image: "./media/products/boya-chinese.jpg",
    createdAt: 10010,
  },
  {
    id: "prod-2",
    name: "Bộ sách Minna no Nihongo I (Bản dịch + Sách giáo khoa)",
    category: "Sách và giáo trình",
    price: 110000,
    condition: "Mới 92%",
    description:
      "Pass trọn bộ 2 quyển tiếng Nhật sơ cấp dùng cho năm nhất. Không rách trang, không viết mực đỏ. Giao trực tiếp tại khuôn viên ULIS.",
    seller: "Lê Thu Hà",
    sellerMajor: "K58 • Ngôn ngữ Nhật",
    verified: true,
    rating: 4.8,
    reviewsCount: 9,
    reviews: [
      { buyer: "Phạm Hải Yến (K59)", stars: 5, comment: "Đủ bộ 2 quyển như mô tả, bạn bán siêu dễ thương." },
    ],
    contact: {
      phone: "0972 441 903 (Zalo)",
      facebook: "fb.com/thuha.ulis.jp",
      meetup: "Sân nhà A1 ULIS hoặc KTX Ngoại ngữ",
    },
    image: "./media/products/minna-nihongo.jpg",
    createdAt: 10009,
  },
  {
    id: "prod-3",
    name: "Máy tính Casio FX-580VN X chính hãng",
    category: "Đồ dùng học tập",
    price: 420000,
    condition: "Đã qua sử dụng tốt",
    description:
      "Máy chính hãng còn tem Bitex, phím bấm nảy êm, màn hình sắc nét không điểm chết. Pass lại do đã học xong môn Kinh tế & Thống kê.",
    seller: "Trần Hoàng Nam",
    sellerMajor: "K57 • Sư phạm Tiếng Anh",
    verified: true,
    rating: 5.0,
    reviewsCount: 15,
    reviews: [
      { buyer: "Vũ Đức Mạnh (K58)", stars: 5, comment: "Test máy tại chỗ chạy mượt, đầy đủ nắp trượt, giá hợp lý." },
      { buyer: "Nguyễn Thảo Linh (K59)", stars: 5, comment: "Anh Nam bán hàng uy tín, mô tả chuẩn 100%." },
    ],
    contact: {
      phone: "0915 883 214 (Zalo)",
      facebook: "fb.com/hoangnam.ulis",
      meetup: "Căng tin ULIS hoặc nhà Điều hành",
    },
    image: "./media/products/casio-fx580.jpg",
    createdAt: 10008,
  },
  {
    id: "prod-4",
    name: "Đèn bàn học LED chống cận Rạng Đông",
    category: "Đồ dùng học tập",
    price: 135000,
    condition: "Mới 90%",
    description:
      "Đèn ánh sáng dịu mắt, có 3 chế độ vàng/trung tính/trắng và cần gập linh hoạt. Dùng rất giữ gìn, còn sáng đều.",
    seller: "Đỗ Quỳnh Trang",
    sellerMajor: "K56 • Ngôn ngữ Hàn",
    verified: true,
    rating: 4.9,
    reviewsCount: 7,
    reviews: [
      { buyer: "Bùi Thu Thủy (K58)", stars: 5, comment: "Đèn sáng dịu không bị chói, đóng gói rất cẩn thận." },
    ],
    contact: {
      phone: "0963 118 450 (Zalo)",
      facebook: "fb.com/quynhtrang.kr",
      meetup: "Khu vực KTX Ngoại ngữ / Cổng trường ULIS",
    },
    image: "./media/products/den-ban-led.jpg",
    createdAt: 10007,
  },
  {
    id: "prod-5",
    name: "Tai nghe Sony WH-CH520 màu kem",
    category: "Đồ điện tử",
    price: 690000,
    condition: "Mới 95%",
    description:
      "Pin siêu trâu lên đến 50 giờ, đeo nhẹ êm tai rất hợp luyện nghe IELTS và học online. Kèm dây sạc Type-C, đệm tai còn sạch đẹp.",
    seller: "Phạm Đức Anh",
    sellerMajor: "K56 • Ngôn ngữ Anh",
    verified: true,
    rating: 4.9,
    reviewsCount: 11,
    reviews: [
      { buyer: "Hoàng Minh Khôi (K57)", stars: 5, comment: "Âm thanh rõ, pin lâu đúng như mô tả, kết nối Bluetooth nhanh." },
    ],
    contact: {
      phone: "0936 774 512 (Zalo)",
      facebook: "fb.com/ducanh.ulis",
      meetup: "Thư viện ULIS / Quán cafe gần cổng trường",
    },
    image: "./media/products/tai-nghe-sony.jpg",
    createdAt: 10006,
  },
  {
    id: "prod-6",
    name: "Chuột Logitech M331 Silent",
    category: "Đồ điện tử",
    price: 190000,
    condition: "Mới 90%",
    description:
      "Chuột click cực êm không gây tiếng ồn khi học nhóm hoặc ngồi thư viện. Còn đầy đủ đầu thu USB và tặng kèm 1 viên pin AA mới.",
    seller: "Vũ Gia Huy",
    sellerMajor: "K57 • Ngôn ngữ Đức",
    verified: true,
    rating: 4.8,
    reviewsCount: 6,
    reviews: [
      { buyer: "Đặng Ngọc Ánh (K58)", stars: 5, comment: "Chuột êm ru, dùng ở thư viện cực thích." },
    ],
    contact: {
      phone: "0948 509 321 (Zalo)",
      facebook: "fb.com/giahuy.ulis.de",
      meetup: "Giảng đường B3 ULIS",
    },
    image: "./media/products/chuot-logitech.jpg",
    createdAt: 10005,
  },
  {
    id: "prod-7",
    name: "Áo hoodie xanh rêu (Size M)",
    category: "Quần áo",
    price: 150000,
    condition: "Mới 95%",
    description:
      "Áo form rộng unisex dễ phối đồ, chất nỉ dày ấm không xù lông. Mình mới mặc 2 lần đi chụp kỷ yếu nhóm nên còn rất mới.",
    seller: "Bùi Khánh Linh",
    sellerMajor: "K57 • Ngôn ngữ Pháp",
    verified: true,
    rating: 5.0,
    reviewsCount: 8,
    reviews: [
      { buyer: "Nguyễn Hồng Nhung (K59)", stars: 5, comment: "Áo thơm sạch, màu xanh rêu ngoài đời còn đẹp hơn ảnh!" },
    ],
    contact: {
      phone: "0981 302 749 (Zalo)",
      facebook: "fb.com/khanhlinh.fr",
      meetup: "Sân nhà A2 ULIS",
    },
    image: "./media/products/hoodie-xanh-reu.jpg",
    createdAt: 10004,
  },
  {
    id: "prod-8",
    name: "Cardigan len kem (Freesize)",
    category: "Quần áo",
    price: 120000,
    condition: "Áo pass lại, tình trạng like new",
    description:
      "Cardigan len mềm mịn, không bai dão, mặc đi học mùa thu đông siêu xinh. Đã giặt sạch thơm trước khi giao.",
    seller: "Hoàng Thảo Vy",
    sellerMajor: "K58 • Ngôn ngữ Anh",
    verified: true,
    rating: 4.8,
    reviewsCount: 5,
    reviews: [
      { buyer: "Lê Khánh Chi (K59)", stars: 5, comment: "Áo mềm và sạch, giao nhanh trong ngày." },
    ],
    contact: {
      phone: "0979 614 285 (Zalo)",
      facebook: "fb.com/thaovy.ulis",
      meetup: "Cổng chính ULIS",
    },
    image: "./media/products/cardigan-kem.jpg",
    createdAt: 10003,
  },
  {
    id: "prod-9",
    name: "Kệ sách gỗ mini 2 tầng",
    category: "Đồ dùng sinh hoạt",
    price: 95000,
    condition: "Mới 90%",
    description:
      "Kệ gỗ chắc chắn, kích thước gọn 40x20x35cm phù hợp bàn học phòng trọ/KTX, đựng được khoảng 15-20 cuốn giáo trình.",
    seller: "Ngô Minh Quân",
    sellerMajor: "K56 • Ngôn ngữ Nhật",
    verified: true,
    rating: 4.9,
    reviewsCount: 10,
    reviews: [
      { buyer: "Trần Gia Bảo (K58)", stars: 5, comment: "Kệ chắc chắn, tháo lắp gọn dễ chở về phòng." },
    ],
    contact: {
      phone: "0967 229 810 (Zalo)",
      facebook: "fb.com/minhquan.ulis",
      meetup: "KTX Ngoại ngữ / Ngõ 201 Trần Quốc Hoàn",
    },
    image: "./media/products/ke-sach-go.jpg",
    createdAt: 10002,
  },
  {
    id: "prod-10",
    name: "Bình giữ nhiệt Lock&Lock 500ml",
    category: "Đồ dùng sinh hoạt",
    price: 145000,
    condition: "Mới 95%",
    description:
      "Bình giữ lạnh/nóng rất tốt từ sáng đến chiều, gioăng cao su kín không rò nước. Mình được tặng bình mới nên pass lại.",
    seller: "Trịnh Ngọc Mai",
    sellerMajor: "K57 • Ngôn ngữ Trung",
    verified: true,
    rating: 5.0,
    reviewsCount: 9,
    reviews: [
      { buyer: "Đoàn Thanh Hương (K58)", stars: 5, comment: "Bình mới tinh không móp méo, giữ đá cả buổi học." },
    ],
    contact: {
      phone: "0988 941 620 (Zalo)",
      facebook: "fb.com/ngocmai.ulis",
      meetup: "Căng tin ULIS hoặc Giảng đường B2",
    },
    image: "./media/products/binh-giu-nhiet.jpg",
    createdAt: 10001,
  },
];

function loadProducts() {
  const defaultMap = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]));
  try {
    const saved = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let migrated = false;
        allProducts = parsed.map((item) => {
          const initialMatch = defaultMap.get(item.id);
          if (initialMatch && (!item.image || String(item.image).startsWith("data:image/svg+xml"))) {
            migrated = true;
            return { ...item, image: initialMatch.image };
          }
          return item;
        });
        if (migrated) saveProducts();
        return;
      }
    }
  } catch (err) {
    console.warn("Không thể đọc dữ liệu từ localStorage:", err);
  }
  allProducts = INITIAL_PRODUCTS.map((p) => ({ ...p }));
}

function saveProducts() {
  try {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(allProducts));
  } catch (err) {
    console.warn("Dung lượng localStorage đầy, lưu không kèm ảnh lớn:", err);
    showToast("Đã đăng sản phẩm! (Ảnh dung lượng lớn chỉ lưu tạm trong phiên hiện tại)", "warning");
  }
}

/* ================= 1. NAVBAR & MOBILE MENU ================= */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".navbar__link");

  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (navToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove("is-open");
      navToggle.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => link.addEventListener("click", closeMenu));
    navMenu.querySelectorAll("button").forEach((btn) => btn.addEventListener("click", closeMenu));
  }

  const sections = Array.from(document.querySelectorAll("section[id], footer[id]"));
  if (sections.length > 0 && navLinks.length > 0) {
    const highlightActiveLink = () => {
      const scrollPos = window.scrollY + 140;
      let currentId = "";
      sections.forEach((section) => {
        if (scrollPos >= section.offsetTop) currentId = section.id;
      });
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
      });
    };
    window.addEventListener("scroll", highlightActiveLink, { passive: true });
    highlightActiveLink();
  }
}

/* ================= 2. HERO CAROUSEL ================= */
function initHeroCarousel() {
  const carousel = document.getElementById("heroCarousel");
  const track = document.getElementById("carouselTrack");
  const prevBtn = document.getElementById("carouselPrev");
  const nextBtn = document.getElementById("carouselNext");
  const dots = Array.from(document.querySelectorAll("#carouselDots .carousel__dot"));

  if (!carousel || !track) return;
  const slides = Array.from(track.children);
  const total = slides.length;
  if (total <= 1) return;

  let currentIndex = 0;
  let autoPlayTimer = null;
  let touchStartX = 0;

  const goToSlide = (index) => {
    currentIndex = (index + total) % total;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === currentIndex));
    dots.forEach((dot, i) => {
      const active = i === currentIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });
  };

  const stopAutoPlay = () => {
    if (autoPlayTimer) {
      window.clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  };

  const startAutoPlay = () => {
    stopAutoPlay();
    autoPlayTimer = window.setInterval(() => goToSlide(currentIndex + 1), 4500);
  };

  if (prevBtn) prevBtn.addEventListener("click", () => { goToSlide(currentIndex - 1); startAutoPlay(); });
  if (nextBtn) nextBtn.addEventListener("click", () => { goToSlide(currentIndex + 1); startAutoPlay(); });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      goToSlide(Number(dot.dataset.slide || 0));
      startAutoPlay();
    });
  });

  carousel.addEventListener("mouseenter", stopAutoPlay);
  carousel.addEventListener("mouseleave", startAutoPlay);
  carousel.addEventListener("focusin", stopAutoPlay);
  carousel.addEventListener("focusout", startAutoPlay);

  carousel.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carousel.addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 40) {
      goToSlide(diff < 0 ? currentIndex + 1 : currentIndex - 1);
      startAutoPlay();
    }
  }, { passive: true });

  startAutoPlay();
}

/* ================= 3. MARKETPLACE: SEARCH, FILTER, SORT & RENDER ================= */
function initMarketplaceControls() {
  const searchInput = document.getElementById("marketplaceSearch");
  const clearBtn = document.getElementById("searchClearBtn");
  const sortSelect = document.getElementById("marketplaceSort");
  const chips = Array.from(document.querySelectorAll("#categoryBar .category-chip"));
  const resetFilterBtn = document.getElementById("resetFilterBtn");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.trim();
      if (clearBtn) clearBtn.hidden = searchQuery.length === 0;
      renderProducts();
    });
  }

  if (clearBtn && searchInput) {
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      clearBtn.hidden = true;
      searchInput.focus();
      renderProducts();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      sortOption = sortSelect.value;
      renderProducts();
    });
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((item) => {
        item.classList.remove("is-active");
        item.setAttribute("aria-selected", "false");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-selected", "true");
      activeCategory = chip.dataset.category || "all";
      renderProducts();
    });
  });

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener("click", () => {
      activeCategory = "all";
      searchQuery = "";
      sortOption = "newest";
      if (searchInput) searchInput.value = "";
      if (clearBtn) clearBtn.hidden = true;
      if (sortSelect) sortSelect.value = "newest";
      chips.forEach((chip) => {
        const isAll = chip.dataset.category === "all";
        chip.classList.toggle("is-active", isAll);
        chip.setAttribute("aria-selected", String(isAll));
      });
      renderProducts();
    });
  }
}

function getFilteredProducts() {
  const normalizedQuery = normalizeText(searchQuery);

  let filtered = allProducts.filter((item) => {
    const matchCategory = activeCategory === "all" || item.category === activeCategory;
    if (!matchCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = normalizeText(
      `${item.name} ${item.category} ${item.condition} ${item.description} ${item.seller}`
    );
    return haystack.includes(normalizedQuery);
  });

  if (sortOption === "price-asc") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sortOption === "price-desc") {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  } else {
    filtered = [...filtered].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  return filtered;
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const emptyState = document.getElementById("marketplaceEmpty");
  const countEl = document.getElementById("marketplaceResultCount");

  if (!grid) return;

  const list = getFilteredProducts();

  if (countEl) {
    countEl.textContent = `Hiển thị ${list.length} / ${allProducts.length} sản phẩm`;
  }

  if (list.length === 0) {
    grid.innerHTML = "";
    if (emptyState) emptyState.hidden = false;
    return;
  }

  if (emptyState) emptyState.hidden = true;

  grid.innerHTML = list
    .map(
      (item) => `
      <article class="product-card" data-product-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="Xem chi tiết ${escapeHtml(item.name)}">
        <div class="product-card__media">
          ${
            item.image
              ? `<img
                  src="${escapeHtml(item.image)}"
                  alt="${escapeHtml(item.name)}"
                  class="product-card__img"
                  data-fallback-category="${escapeHtml(item.category)}"
                  loading="lazy"
                />`
              : buildFallbackMediaHtml(item.category)
          }
          <span class="product-card__category">${escapeHtml(item.category)}</span>
          <span class="product-card__condition">${escapeHtml(item.condition)}</span>
          ${item.isNew ? '<span class="product-card__new-tag">Mới đăng</span>' : ""}
        </div>
        <div class="product-card__body">
          <div class="product-card__meta-row">
            <span class="product-card__rating" aria-label="Đánh giá ${item.rating} sao">
              ★ ${Number(item.rating || 5).toFixed(1)} (${item.reviewsCount || 1})
            </span>
          </div>
          <h3 class="product-card__title">${escapeHtml(item.name)}</h3>
          <div class="product-card__price">
            <span>${formatPriceNumber(item.price)}</span>
            <span class="product-card__currency">VNĐ</span>
          </div>
          <div class="product-card__seller">
            <span class="seller-name">${escapeHtml(item.seller)}</span>
            <span class="verified-badge" title="Tài khoản đã xác thực thẻ sinh viên ULIS">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.06 13.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.66z"/>
              </svg>
              Đã xác thực SV ULIS
            </span>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  attachImageFallbacks(grid);

  grid.querySelectorAll(".product-card").forEach((card) => {
    const openDetail = () => {
      const product = allProducts.find((p) => p.id === card.dataset.productId);
      if (product) openDetailModal(product);
    };
    card.addEventListener("click", openDetail);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDetail();
      }
    });
  });
}

/* ================= 4. MODAL 1: ĐĂNG SẢN PHẨM ================= */
function syncPostModalVerifyState() {
  const verified = getVerifiedUser();
  const verifyNotice = document.getElementById("postVerifyNotice");
  const verifiedBanner = document.getElementById("postVerifiedBanner");
  const verifiedText = document.getElementById("postVerifiedText");
  const submitBtn = document.getElementById("postSubmitBtn");
  const sellerInput = document.getElementById("prodSeller");

  if (verifyNotice) verifyNotice.hidden = Boolean(verified);
  if (verifiedBanner) verifiedBanner.hidden = !verified;
  if (verifiedText && verified) {
    verifiedText.textContent = `Đã xác thực: ${verified.fullName} • MSV ${verified.studentId} - Bạn có thể đăng bán sản phẩm.`;
  }
  if (submitBtn) {
    submitBtn.disabled = !verified;
    submitBtn.title = verified ? "" : "Vui lòng xác thực sinh viên ULIS trước khi đăng bán";
  }
  if (verified && sellerInput && !sellerInput.value.trim()) {
    sellerInput.value = verified.fullName;
  }
}

function initPostProductModal() {
  const modal = document.getElementById("postModal");
  const form = document.getElementById("postProductForm");
  const imageInput = document.getElementById("prodImage");
  const previewWrap = document.getElementById("prodImagePreviewWrap");
  const previewImg = document.getElementById("prodImagePreview");
  const placeholder = document.getElementById("prodImagePlaceholder");
  const removeBtn = document.getElementById("prodImageRemoveBtn");
  const sellerInput = document.getElementById("prodSeller");
  const openVerifyBtn = document.getElementById("postOpenVerifyBtn");
  const verifyModal = document.getElementById("verifyModal");

  if (!modal || !form) return;

  const resetImagePreview = () => {
    uploadedImageDataUrl = "";
    if (imageInput) imageInput.value = "";
    if (previewImg) previewImg.src = "";
    if (previewWrap) previewWrap.hidden = true;
    if (placeholder) placeholder.hidden = false;
  };

  syncPostModalVerifyState();

  document.querySelectorAll("[data-open-post-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      syncPostModalVerifyState();
      openModal(modal);
    });
  });

  if (openVerifyBtn && verifyModal) {
    openVerifyBtn.addEventListener("click", () => {
      reopenPostAfterVerify = true;
      closeModal(modal);
      const verifyTrigger = document.querySelector("[data-open-verify-modal]");
      if (verifyTrigger) {
        verifyTrigger.click();
      } else {
        openModal(verifyModal);
      }
    });
  }

  if (imageInput) {
    imageInput.addEventListener("change", () => {
      const file = imageInput.files && imageInput.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        showToast("Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP).", "warning");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        resizeImageDataUrl(String(e.target.result || ""), 820, (resizedUrl) => {
          uploadedImageDataUrl = resizedUrl;
          if (previewImg) previewImg.src = resizedUrl;
          if (placeholder) placeholder.hidden = true;
          if (previewWrap) previewWrap.hidden = false;
        });
      };
      reader.readAsDataURL(file);
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      resetImagePreview();
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const verifiedUser = getVerifiedUser();
    if (!verifiedUser) {
      syncPostModalVerifyState();
      showToast("Bạn cần xác thực sinh viên ULIS trước khi đăng bán sản phẩm.", "warning");
      return;
    }

    const name = document.getElementById("prodName").value.trim();
    const category = document.getElementById("prodCategory").value;
    const price = Number(document.getElementById("prodPrice").value);
    const condition = document.getElementById("prodCondition").value;
    const sellerRaw = sellerInput ? sellerInput.value.trim() : "";
    const description = document.getElementById("prodDesc").value.trim();

    if (!name || Number.isNaN(price) || price < 0 || !description) {
      showToast("Vui lòng điền đầy đủ thông tin sản phẩm.", "warning");
      return;
    }

    const sellerName = sellerRaw || verifiedUser.fullName;

    const newProduct = {
      id: `prod-${Date.now()}`,
      name,
      category,
      price,
      condition,
      description,
      seller: sellerName,
      sellerMajor: verifiedUser ? `MSV ${verifiedUser.studentId} • ULIS` : "Sinh viên ULIS",
      verified: true,
      rating: 5.0,
      reviewsCount: 1,
      reviews: [
        {
          buyer: "Hệ thống U-loop",
          stars: 5,
          comment: "Người bán đã xác thực sinh viên ULIS. Sản phẩm vừa được đăng mới.",
        },
      ],
      contact: {
        phone: "0986 202 688 (Zalo Demo)",
        facebook: "Page Góc nhà U / Nhắn tin trực tiếp",
        meetup: "Cổng chính ULIS (Phạm Văn Đồng)",
      },
      image: uploadedImageDataUrl || "",
      createdAt: Date.now(),
      isNew: true,
    };

    allProducts.unshift(newProduct);
    saveProducts();

    // Reset filter to show newly posted item immediately at the top
    activeCategory = "all";
    sortOption = "newest";
    searchQuery = "";
    const searchInput = document.getElementById("marketplaceSearch");
    const clearBtn = document.getElementById("searchClearBtn");
    const sortSelect = document.getElementById("marketplaceSort");
    if (searchInput) searchInput.value = "";
    if (clearBtn) clearBtn.hidden = true;
    if (sortSelect) sortSelect.value = "newest";
    document.querySelectorAll("#categoryBar .category-chip").forEach((chip) => {
      const isAll = chip.dataset.category === "all";
      chip.classList.toggle("is-active", isAll);
      chip.setAttribute("aria-selected", String(isAll));
    });

    renderProducts();
    form.reset();
    resetImagePreview();
    closeModal(modal);
    showToast(`Đã đăng "${name}" thành công lên Chợ đồ cũ ULIS!`);

    const marketplaceSection = document.getElementById("kham-pha");
    if (marketplaceSection) {
      marketplaceSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

/* ================= 5. MODAL 2: CHI TIẾT SẢN PHẨM ================= */
function openDetailModal(product) {
  const modal = document.getElementById("detailModal");
  const body = document.getElementById("detailModalBody");
  if (!modal || !body) return;

  const starsVisual = "★".repeat(Math.round(product.rating || 5)) + "☆".repeat(5 - Math.round(product.rating || 5));
  const reviewsHtml = (product.reviews || [])
    .map(
      (rev) => `
      <div class="detail-review-item">
        <div class="detail-review-head">
          <span>${escapeHtml(rev.buyer)}</span>
          <span style="color:#b7791f">${"★".repeat(rev.stars || 5)}</span>
        </div>
        <p>${escapeHtml(rev.comment)}</p>
      </div>
    `
    )
    .join("");

  body.innerHTML = `
    <div class="detail-layout">
      <div class="detail-media">
        ${
          product.image
            ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" data-fallback-category="${escapeHtml(product.category)}" />`
            : buildFallbackMediaHtml(product.category)
        }
      </div>

      <div>
        <div class="detail-badges">
          <span class="detail-cat-badge">${escapeHtml(product.category)}</span>
          <span class="condition-badge">${escapeHtml(product.condition)}</span>
        </div>

        <h3 class="detail-title" id="detailModalTitle">${escapeHtml(product.name)}</h3>
        <div class="detail-price">${formatPrice(product.price)}</div>
        <p class="detail-desc">${escapeHtml(product.description)}</p>

        <div class="detail-seller-box">
          <div class="detail-seller-top">
            <div>
              <div class="detail-seller-name">${escapeHtml(product.seller)}</div>
              <small style="color: var(--text-muted)">${escapeHtml(product.sellerMajor || "Sinh viên ULIS")}</small>
            </div>
            <span class="verified-badge">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.06 13.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.66z"/>
              </svg>
              Đã xác thực SV ULIS
            </span>
          </div>
          <div class="detail-seller-stars">
            ${starsVisual} <span>${Number(product.rating || 5).toFixed(1)} (${product.reviewsCount || 1} đánh giá)</span>
          </div>
        </div>

        <div class="detail-actions">
          <button type="button" class="btn btn--cta" id="toggleContactBtn">
            Liên hệ người bán
          </button>
          <button type="button" class="btn btn--danger-outline" id="toggleReportBtn">
            Báo cáo người dùng
          </button>
        </div>

        <div class="detail-contact-box" id="detailContactBox" hidden>
          <p><strong>SĐT / Zalo:</strong> ${escapeHtml(product.contact?.phone || "0674 381 942")}</p>
          <p><strong>Facebook:</strong> ${escapeHtml(product.contact?.facebook || "Góc nhà U")}</p>
          <p><strong>Gợi ý hẹn gặp:</strong> ${escapeHtml(product.contact?.meetup || "Cổng chính ULIS")}</p>
          <button type="button" class="btn btn--soft btn--sm" id="copyContactBtn" style="margin-top:6px">
            Sao chép SĐT liên hệ
          </button>
        </div>

        <form class="detail-report-box form-stack" id="detailReportForm" hidden>
          <strong style="color:#9e333d">Báo cáo bài đăng / người dùng</strong>
          <div class="form-group">
            <label for="reportReason">Chọn lý do báo cáo</label>
            <select id="reportReason" required>
              <option value="Sản phẩm không đúng mô tả">Sản phẩm không đúng mô tả</option>
              <option value="Nghi ngờ tài khoản giả mạo / lừa đảo">Nghi ngờ tài khoản giả mạo / lừa đảo</option>
              <option value="Giá bán hoặc thông tin sai lệch">Giá bán hoặc thông tin sai lệch</option>
              <option value="Thái độ giao dịch không phù hợp">Thái độ giao dịch không phù hợp</option>
              <option value="Lý do khác">Lý do khác</option>
            </select>
          </div>
          <div class="form-group">
            <label for="reportNote">Ghi chú thêm (tùy chọn)</label>
            <textarea id="reportNote" rows="2" placeholder="Mô tả chi tiết để đội ngũ U-loop kiểm tra nhanh hơn..."></textarea>
          </div>
          <div class="modal__form-actions">
            <button type="button" class="btn btn--outline btn--sm" id="cancelReportBtn">Hủy</button>
            <button type="submit" class="btn btn--danger-outline btn--sm">Gửi báo cáo</button>
          </div>
        </form>
      </div>
    </div>

    <div class="detail-reviews">
      <h4>Đánh giá từ người mua trước (${(product.reviews || []).length})</h4>
      <div class="detail-review-list">
        ${reviewsHtml || '<p style="color:var(--text-muted);font-size:0.9rem">Chưa có nhận xét nào cho người bán này.</p>'}
      </div>
    </div>
  `;

  attachImageFallbacks(body);

  const contactBtn = document.getElementById("toggleContactBtn");
  const contactBox = document.getElementById("detailContactBox");
  const copyBtn = document.getElementById("copyContactBtn");
  const reportBtn = document.getElementById("toggleReportBtn");
  const reportForm = document.getElementById("detailReportForm");
  const cancelReportBtn = document.getElementById("cancelReportBtn");

  if (contactBtn && contactBox) {
    contactBtn.addEventListener("click", () => {
      const willShow = contactBox.hidden;
      contactBox.hidden = !willShow;
      if (reportForm) reportForm.hidden = true;
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const phone = product.contact?.phone || "0674 381 942";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(phone).catch(() => {});
      }
      showToast(`Đã sao chép thông tin liên hệ: ${phone}`);
    });
  }

  if (reportBtn && reportForm) {
    reportBtn.addEventListener("click", () => {
      const willShow = reportForm.hidden;
      reportForm.hidden = !willShow;
      if (contactBox) contactBox.hidden = true;
    });
  }

  if (cancelReportBtn && reportForm) {
    cancelReportBtn.addEventListener("click", () => {
      reportForm.hidden = true;
    });
  }

  if (reportForm) {
    reportForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const reason = document.getElementById("reportReason").value;
      reportForm.hidden = true;
      reportForm.reset();
      showToast(`U-loop đã ghi nhận báo cáo ("${reason}"). Cảm ơn bạn đã góp phần giữ cộng đồng an toàn!`);
    });
  }

  openModal(modal);
}

/* ================= 6. MODAL 3: XÁC THỰC TÀI KHOẢN SV ULIS (DEMO) ================= */
function initVerifyModal() {
  const modal = document.getElementById("verifyModal");
  const postModal = document.getElementById("postModal");
  const step1 = document.getElementById("verifyStep1");
  const step2 = document.getElementById("verifyStep2");
  const indicators = Array.from(document.querySelectorAll("[data-step-indicator]"));

  const studentIdInput = document.getElementById("verifyStudentId");
  const fullNameInput = document.getElementById("verifyFullName");
  const cardUploadBox = document.getElementById("verifyCardUpload");
  const cardInput = document.getElementById("verifyCardInput");
  const cardImg = document.getElementById("verifyCardImg");
  const cardPlaceholder = document.getElementById("verifyCardPlaceholder");
  const useSampleCardBtn = document.getElementById("useSampleCardBtn");
  const removeCardBtn = document.getElementById("removeVerifyCardBtn");
  const confirmBtn = document.getElementById("verifyConfirmBtn");
  const doneBtn = document.getElementById("verifyDoneBtn");

  const badgeIdentity = document.getElementById("verifyBadgeIdentity");
  const resetVerifyBtn = document.getElementById("resetVerifyDemoBtn");

  if (!modal) return;

  const setVerifyCardPreview = (dataUrl) => {
    verifyCardDataUrl = dataUrl || "";
    if (cardUploadBox) cardUploadBox.classList.remove("is-invalid");
    if (verifyCardDataUrl) {
      if (cardImg) {
        cardImg.src = verifyCardDataUrl;
        cardImg.hidden = false;
      }
      if (cardPlaceholder) cardPlaceholder.hidden = true;
      if (removeCardBtn) removeCardBtn.hidden = false;
    } else {
      if (cardInput) cardInput.value = "";
      if (cardImg) {
        cardImg.src = "";
        cardImg.hidden = true;
      }
      if (cardPlaceholder) cardPlaceholder.hidden = false;
      if (removeCardBtn) removeCardBtn.hidden = true;
    }
  };

  const setVerifyStep = (stepNumber) => {
    if (step1) step1.hidden = stepNumber !== 1;
    if (step2) step2.hidden = stepNumber !== 2;

    indicators.forEach((el) => {
      const idx = Number(el.dataset.stepIndicator);
      el.classList.toggle("is-active", idx === stepNumber);
      el.classList.toggle("is-done", idx < stepNumber);
    });
  };

  const updateHeaderVerifyButtons = () => {
    const verified = getVerifiedUser();
    document.querySelectorAll("[data-open-verify-modal]").forEach((btn) => {
      btn.classList.toggle("is-verified", Boolean(verified));
    });
    document.querySelectorAll("[data-verify-btn-label]").forEach((label) => {
      label.textContent = verified ? "Đã xác thực SV" : "Xác thực SV";
    });
  };

  updateHeaderVerifyButtons();

  document.querySelectorAll("[data-open-verify-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const verified = getVerifiedUser();
      if (verified) {
        if (badgeIdentity) {
          badgeIdentity.textContent = `${verified.fullName} • MSV ${verified.studentId} (ULIS)`;
        }
        setVerifyStep(2);
      } else {
        if (cardUploadBox) cardUploadBox.classList.remove("is-invalid");
        setVerifyStep(1);
      }
      openModal(modal);
    });
  });

  if (cardInput) {
    cardInput.addEventListener("change", () => {
      const file = cardInput.files && cardInput.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        showToast("Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WEBP).", "warning");
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        setVerifyCardPreview(String(e.target.result || ""));
        showToast("Đã tải ảnh thẻ sinh viên ULIS.");
      };
      reader.readAsDataURL(file);
    });
  }

  if (useSampleCardBtn) {
    useSampleCardBtn.addEventListener("click", () => {
      const sid = studentIdInput ? studentIdInput.value.trim() : "23041286";
      const fname = fullNameInput ? fullNameInput.value.trim() : "Nguyễn Minh Anh";
      setVerifyCardPreview(createSampleStudentCardSvg(sid, fname));
      showToast("Đã tải ảnh thẻ sinh viên ULIS mẫu cho phần demo.");
    });
  }

  if (removeCardBtn) {
    removeCardBtn.addEventListener("click", () => {
      setVerifyCardPreview("");
    });
  }

  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      const sid = studentIdInput ? studentIdInput.value.trim() : "";
      const fname = fullNameInput ? fullNameInput.value.trim() : "";
      if (!sid || !fname) {
        showToast("Vui lòng nhập Mã sinh viên và Họ tên trước khi tiếp tục.", "warning");
        return;
      }
      if (!verifyCardDataUrl) {
        if (cardUploadBox) cardUploadBox.classList.add("is-invalid");
        showToast("Vui lòng tải ảnh mặt trước thẻ sinh viên ULIS trước khi xác thực.", "warning");
        return;
      }

      const userObj = {
        studentId: sid,
        fullName: fname,
        hasStudentCard: true,
        verifiedAt: Date.now(),
      };
      try {
        localStorage.setItem(STORAGE_KEY_VERIFIED, JSON.stringify(userObj));
      } catch (_) {}

      if (badgeIdentity) {
        badgeIdentity.textContent = `${userObj.fullName} • MSV ${userObj.studentId} (ULIS)`;
      }
      updateHeaderVerifyButtons();
      syncPostModalVerifyState();
      setVerifyStep(2);
      showToast("Xác thực sinh viên ULIS thành công! Huy hiệu tích xanh đã được kích hoạt.");
    });
  }

  if (doneBtn) {
    doneBtn.addEventListener("click", () => {
      if (reopenPostAfterVerify && getVerifiedUser() && postModal) {
        reopenPostAfterVerify = false;
        syncPostModalVerifyState();
        openModal(postModal);
      } else {
        reopenPostAfterVerify = false;
      }
    });
  }

  if (resetVerifyBtn) {
    resetVerifyBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(STORAGE_KEY_VERIFIED);
      } catch (_) {}
      setVerifyCardPreview("");
      updateHeaderVerifyButtons();
      syncPostModalVerifyState();
      setVerifyStep(1);
    });
  }
}

function getVerifiedUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VERIFIED);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

/* ================= 7. MODAL 4: CHI TIẾT SỰ KIỆN ================= */
function initEventModal() {
  const modal = document.getElementById("eventModal");
  if (!modal) return;

  document.querySelectorAll("[data-open-event-modal]").forEach((trigger) => {
    const handleOpen = () => openModal(modal);

    trigger.addEventListener("click", handleOpen);
    trigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleOpen();
      }
    });
  });
}

/* ================= 8. UNIFIED MODAL & TOAST HELPERS ================= */
function openModal(modal) {
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  if (!modal) return;
  modal.hidden = true;
  if (modal.id === "verifyModal") {
    reopenPostAfterVerify = false;
  }
  const stillOpen = document.querySelector(".modal:not([hidden])");
  if (!stillOpen) {
    document.body.style.overflow = "";
  }
}

function initGlobalModalClose() {
  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => {
      const parentModal = el.closest(".modal");
      closeModal(parentModal);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".modal:not([hidden])").forEach((m) => closeModal(m));
    }
  });
}

function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type === "warning" ? "toast--warning" : ""}`;
  toast.textContent = message;
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
    window.setTimeout(() => toast.remove(), 260);
  }, 3600);
}

/* ================= 8. UTILITIES ================= */
function formatPriceNumber(amount) {
  return new Intl.NumberFormat("vi-VN").format(Number(amount || 0));
}

function formatPrice(amount) {
  return `${formatPriceNumber(amount)} VNĐ`;
}

function normalizeText(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeXml(str) {
  return escapeHtml(str);
}

function resizeImageDataUrl(dataUrl, maxWidth, callback) {
  const img = new Image();
  img.onload = () => {
    if (img.width <= maxWidth) {
      callback(dataUrl);
      return;
    }
    const scale = maxWidth / img.width;
    const canvas = document.createElement("canvas");
    canvas.width = maxWidth;
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      callback(dataUrl);
      return;
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    callback(canvas.toDataURL("image/jpeg", 0.82));
  };
  img.onerror = () => callback(dataUrl);
  img.src = dataUrl;
}
