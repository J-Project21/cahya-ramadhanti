// ===== DATA MENU =====
const menuItems = [
  {
    id: 1,
    name: "Rendang Padang",
    address: "121 Summit Street",
    rating: 4.8,
    distance: "1 km",
    price: 55000,
    category: "Masakan Utama",
    image: "images/rendang.jpg",
    description: "Masakan khas Indonesia berbahan dasar daging sapi yang di masak lama dengan santan dan rempah-rempah pilihan hingga kuahnya mengering sempurna.",
    featured: true
  },
  {
    id: 2,
    name: "Ayam Bakar Taliwang",
    address: "Jl. Nusa Tenggara No. 5",
    rating: 4.7,
    distance: "2 km",
    price: 45000,
    category: "Masakan Utama",
    image: "images/ayam-bakar-taliwang.jpeg",
    description: "Ayam bakar khas Lombok yang dibumbui dengan rempah-rempah khas Nusa Tenggara Barat, menghasilkan cita rasa yang lezat dan menggugah selera.",
    featured: true
  },
  {
    id: 3,
    name: "Sop Konro Makassar",
    address: "Jl. Sulawesi No. 12",
    rating: 4.9,
    distance: "1.5 km",
    price: 60000,
    category: "Masakan Utama",
    image: "images/sop-konro-makassar.jpeg",
    description: "Sup iga sapi khas Makassar dengan kuah hitam pekat dari kluwek yang kaya rempah, disajikan dengan buras atau ketupat.",
    featured: true
  },
  {
    id: 4,
    name: "Gudeg Yogyakarta",
    address: "Jl. Malioboro No. 3",
    rating: 4.6,
    distance: "3 km",
    price: 35000,
    category: "Masakan Utama",
    image: "images/gudeg.jpeg",
    description: "Makanan khas Yogyakarta dari nangka muda yang dimasak dengan santan dan berbagai rempah selama berjam-jam hingga menghasilkan cita rasa manis yang khas.",
    featured: false
  },
  {
    id: 5,
    name: "Seruit Ikan Lampung",
    address: "Jl. Lampung Raya No. 7",
    rating: 4.5,
    distance: "2.5 km",
    price: 40000,
    category: "Masakan Utama",
    image: "images/seruit-olahan-ikan-khas-lampung.jpeg",
    description: "Masakan khas Lampung berupa ikan yang dibakar lalu disajikan dengan sambal seruit dari tempoyak dan terasi, cita rasa asam-pedas yang khas.",
    featured: false
  },
  {
    id: 6,
    name: "Ikan Bakar Manokwari",
    address: "Jl. Papua Barat No. 9",
    rating: 4.8,
    distance: "4 km",
    price: 65000,
    category: "Masakan Utama",
    image: "images/ikan-bakar-manokwari.jpeg",
    description: "Ikan bakar khas Papua dengan bumbu Manokwari yang menggunakan cabai rawit merah dan daun kemangi, menghasilkan rasa pedas segar yang unik.",
    featured: false
  },
  {
    id: 7,
    name: "Lumpia Basah",
    address: "Jl. Semarang No. 4",
    rating: 4.4,
    distance: "1 km",
    price: 25000,
    category: "Jajanan",
    image: "images/lumpia-basah.jpeg",
    description: "Jajanan khas Semarang berupa rebung yang dimasak dengan udang dan telur, dibungkus kulit lumpia tipis yang lembut.",
    featured: false
  },
  {
    id: 8,
    name: "Karedok Sunda",
    address: "Jl. Sunda Kelapa No. 6",
    rating: 4.3,
    distance: "2 km",
    price: 20000,
    category: "Jajanan",
    image: "images/resep-karedok-sunda-1.jpeg",
    description: "Salad khas Sunda dari sayuran mentah yang disiram bumbu kacang segar dengan kencur, memberikan cita rasa yang segar dan lezat.",
    featured: false
  },
  {
    id: 9,
    name: "Makanan Khas Bali",
    address: "Jl. Bali Indah No. 11",
    rating: 4.7,
    distance: "3 km",
    price: 50000,
    category: "Masakan Utama",
    image: "images/makanan-tradisional-bali-1.jpg",
    description: "Sajian khas Bali yang kaya akan rempah-rempah pilihan, dimasak dengan teknik tradisional yang telah diwariskan turun-temurun.",
    featured: false
  },
  {
    id: 10,
    name: "Jajanan Pasar",
    address: "Pasar Tradisional No. 1",
    rating: 4.2,
    distance: "0.5 km",
    price: 15000,
    category: "Jajanan",
    image: "images/jajanan-pasar-1.jpg",
    description: "Aneka jajanan pasar tradisional Indonesia yang manis dan lezat, terbuat dari bahan-bahan alami pilihan.",
    featured: false
  },
  {
    id: 11,
    name: "Dadar Gulung",
    address: "Jl. Kue Basah No. 2",
    rating: 4.5,
    distance: "1 km",
    price: 15000,
    category: "Jajanan",
    image: "images/dadargulung.jpg",
    description: "Kue tradisional berupa dadar tipis hijau berisi kelapa parut yang dimasak dengan gula merah, perpaduan rasa manis gurih yang sempurna.",
    featured: false
  },
  {
    id: 12,
    name: "Lupis",
    address: "Jl. Kue Tradisional No. 8",
    rating: 4.3,
    distance: "1.5 km",
    price: 12000,
    category: "Jajanan",
    image: "images/lupis.jpg",
    description: "Kue tradisional dari ketan yang dibentuk segitiga, disajikan dengan parutan kelapa dan sirup gula merah yang harum.",
    featured: false
  }
];

// ===== DATA USER DEMO =====
const demoUser = {
  name: "Cahya Ramadhanti",
  email: "Cahyaramadhanti@gmail.com",
  plan: "Mingguan",
  address: "Palembang, Sumatera Selatan"
};

// ===== RIWAYAT PESANAN DEMO =====
const demoOrders = [
  {
    id: "ORD-001",
    date: "20 Jan 2025",
    items: [
      { name: "Rendang Padang", qty: 2, price: 55000 },
      { name: "Gudeg Yogyakarta", qty: 1, price: 35000 }
    ],
    total: 151000,
    status: "Selesai"
  },
  {
    id: "ORD-002",
    date: "22 Jan 2025",
    items: [
      { name: "Sop Konro Makassar", qty: 1, price: 60000 }
    ],
    total: 86000,
    status: "Selesai"
  },
  {
    id: "ORD-003",
    date: "25 Jan 2025",
    items: [
      { name: "Ayam Bakar Taliwang", qty: 3, price: 45000 },
      { name: "Lumpia Basah", qty: 2, price: 25000 }
    ],
    total: 201000,
    status: "Selesai"
  }
];
