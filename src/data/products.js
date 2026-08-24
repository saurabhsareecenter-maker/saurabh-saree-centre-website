// Realistic Product Database for VANYA - Luxury Indian Women's Fashion

export const categories = [
  {
    id: "sarees",
    name: "Sarees",
    slug: "sarees",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop",
    description: "Handcrafted Kanjivaram, Banarasi, Organza & Chiffon Sarees designed for royalty.",
    count: 6
  },
  {
    id: "kurtis",
    name: "Kurtis",
    slug: "kurtis",
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop",
    description: "Elegant dailywear and festive Lucknawi Chikankari & Printed Kurtis.",
    count: 6
  },
  {
    id: "kurta-sets",
    name: "Kurta Sets",
    slug: "kurta-sets",
    image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop",
    description: "Complete Anarkali, Straight & Sharara sets paired with luxurious dupattas.",
    count: 6
  },
  {
    id: "dresses",
    name: "Dresses",
    slug: "dresses",
    image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=800&auto=format&fit=crop",
    description: "Modern Indo-Western fusion maxi dresses and block printed ethnic gowns.",
    count: 6
  },
  {
    id: "dupattas",
    name: "Dupattas",
    slug: "dupattas",
    image: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=800&auto=format&fit=crop",
    description: "Rich Banarasi, Phulkari, Velvet & Organza statement dupattas.",
    count: 6
  }
];

export const occasions = [
  { id: "festive", name: "Festive Glam", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop" },
  { id: "wedding", name: "Royal Wedding", image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop" },
  { id: "office", name: "Office Wear", image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=800&auto=format&fit=crop" },
  { id: "casual", name: "Casual Breeze", image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=800&auto=format&fit=crop" },
  { id: "party", name: "Party Wear", image: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=800&auto=format&fit=crop" }
];

export const products = [
  // SAREES
  {
    id: "sar-01",
    slug: "royal-kanjivaram-pure-silk-saree",
    name: "Royal Kanjivaram Pure Silk Saree with Zari Border",
    category: "sarees",
    categoryName: "Sarees",
    price: 6499,
    mrp: 10999,
    discount: 40,
    rating: 4.9,
    reviews: 142,
    isNew: true,
    isBestseller: true,
    inStock: true,
    fabric: "Pure Silk",
    color: "Maroon & Gold",
    colorHex: "#6B1D2F",
    occasion: "wedding",
    sizes: ["Unstitched Blouse"],
    shortDescription: "Handloomed pure Kanjivaram silk saree adorned with intricate gold zari brocade and contrasting pallu.",
    description: "Embrace regal elegance with VANYA's flagship Kanjivaram silk saree. Woven by master artisans in Tamil Nadu, this saree features rich zari motif work across the body and a heavy traditional pallu. Accompanied by an unstitched running blouse piece.",
    details: {
      fabricMaterial: "100% Pure Silk with Real Zari Weave",
      sizeFit: "Length: 5.5 meters saree + 0.8 meter blouse piece",
      washCare: "Dry Clean Only. Store wrapped in pure cotton cloth away from moisture.",
      shipping: "Dispatched within 24 hours. Express delivery available across India."
    },
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "sar-02",
    slug: "blush-pink-floral-chiffon-designer-saree",
    name: "Blush Pink Floral Printed Chiffon Saree",
    category: "sarees",
    categoryName: "Sarees",
    price: 2499,
    mrp: 4499,
    discount: 44,
    rating: 4.7,
    reviews: 98,
    isNew: true,
    isBestseller: false,
    inStock: true,
    fabric: "Chiffon",
    color: "Blush Pink",
    colorHex: "#E8B4B8",
    occasion: "party",
    sizes: ["Unstitched Blouse"],
    shortDescription: "Ultra-lightweight floral printed chiffon saree featuring hand-stitched sequin lace trim.",
    description: "Perfect for daytime festivities and cocktail soirées, this ethereal chiffon saree drapes effortlessly. Features pastel botanical prints and a delicate sequined border that catches the light beautifully.",
    details: {
      fabricMaterial: "Premium Pure Chiffon",
      sizeFit: "Saree length: 5.5m, Blouse length: 0.8m",
      washCare: "Gentle Hand Wash or Dry Clean.",
      shipping: "Free shipping on prepaid orders."
    },
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "sar-03",
    slug: "banarasi-tissue-silk-champagne-gold-saree",
    name: "Handwoven Banarasi Tissue Silk Saree in Gold",
    category: "sarees",
    categoryName: "Sarees",
    price: 7999,
    mrp: 12999,
    discount: 38,
    rating: 4.8,
    reviews: 76,
    isNew: false,
    isBestseller: true,
    inStock: true,
    fabric: "Tissue Silk",
    color: "Champagne Gold",
    colorHex: "#C5A059",
    occasion: "wedding",
    sizes: ["Unstitched Blouse"],
    shortDescription: "Luminous champagne gold tissue silk saree woven with silver-gold metallic threads.",
    description: "Radiate unmatched splendor with this authentic Varanasi tissue silk saree. Soft to touch with an iridescent sheen, it is a heirloom piece crafted for grand celebrations.",
    details: {
      fabricMaterial: "Banarasi Tissue Silk with Metallic Zari",
      sizeFit: "Saree length: 5.5m, Blouse length: 0.8m",
      washCare: "Strictly Dry Clean Only.",
      shipping: "Insured shipping via Blue Dart Express."
    },
    images: [
      "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "sar-04",
    slug: "mint-green-organza-zari-embroidered-saree",
    name: "Mint Green Organza Hand Embroidered Saree",
    category: "sarees",
    categoryName: "Sarees",
    price: 3899,
    mrp: 6499,
    discount: 40,
    rating: 4.6,
    reviews: 54,
    isNew: true,
    isBestseller: false,
    inStock: true,
    fabric: "Organza",
    color: "Mint Green",
    colorHex: "#98FF98",
    occasion: "festive",
    sizes: ["Unstitched Blouse"],
    shortDescription: "Crisp organza saree featuring delicate hand-embroidered floral vines along scallops.",
    description: "Crisp, airy, and distinctly modern. Made from fine Sheer Organza with subtle pearl work and scalloped borders.",
    details: {
      fabricMaterial: "Pure Glass Organza",
      sizeFit: "5.5m Saree + 0.8m Blouse",
      washCare: "Dry Clean Only.",
      shipping: "Standard delivery in 3-5 business days."
    },
    images: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "sar-05",
    slug: "midnight-black-georgette-sequins-party-saree",
    name: "Midnight Black Georgette Sequins Work Saree",
    category: "sarees",
    categoryName: "Sarees",
    price: 3299,
    mrp: 5999,
    discount: 45,
    rating: 4.9,
    reviews: 110,
    isNew: false,
    isBestseller: true,
    inStock: true,
    fabric: "Georgette",
    color: "Midnight Black",
    colorHex: "#111111",
    occasion: "party",
    sizes: ["Unstitched Blouse"],
    shortDescription: "Glamorous black fluid georgette saree embellished with tone-on-tone micro sequins.",
    description: "Turn heads at evening galas in this glamorous black georgette saree featuring fluid drape and shimmering micro-sequin rows.",
    details: {
      fabricMaterial: "Faux Georgette with Micro Sequins",
      sizeFit: "5.5m Saree + 0.8m Designer Blouse Fabric",
      washCare: "Dry Clean Recommended.",
      shipping: "Fast delivery available."
    },
    images: [
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "sar-06",
    slug: "mustard-yellow-chanderi-cotton-silk-saree",
    name: "Mustard Yellow Chanderi Silk Daily Wear Saree",
    category: "sarees",
    categoryName: "Sarees",
    price: 1999,
    mrp: 3499,
    discount: 42,
    rating: 4.5,
    reviews: 62,
    isNew: false,
    isBestseller: false,
    inStock: true,
    fabric: "Cotton Silk",
    color: "Mustard Yellow",
    colorHex: "#E1AD01",
    occasion: "casual",
    sizes: ["Unstitched Blouse"],
    shortDescription: "Breathable Chanderi cotton silk saree with traditional geometric print & zari border.",
    description: "Effortlessly elegant for daily wear and office occasions. Light on skin with an authentic earthy feel.",
    details: {
      fabricMaterial: "Chanderi Cotton Silk Blend",
      sizeFit: "5.5m Saree + 0.8m Blouse",
      washCare: "Hand wash separately in cold water.",
      shipping: "Ships in 24 hours."
    },
    images: [
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop"
    ]
  },

  // KURTIS
  {
    id: "kur-01",
    slug: "ivory-chikankari-hand-embroidered-cotton-kurti",
    name: "Ivory Lucknowi Chikankari Pure Cotton Kurti",
    category: "kurtis",
    categoryName: "Kurtis",
    price: 1899,
    mrp: 2999,
    discount: 36,
    rating: 4.8,
    reviews: 184,
    isNew: true,
    isBestseller: true,
    inStock: true,
    fabric: "Cotton",
    color: "Ivory White",
    colorHex: "#FAF9F6",
    occasion: "office",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    shortDescription: "Authentic handmade Lucknowi Chikankari embroidery on soft breathable 100% cotton.",
    description: "A wardrobe timeless essential. Hand-embroidered by artisan women from Lucknow using traditional Bakhiya and Phanda stitches.",
    details: {
      fabricMaterial: "100% Premium Cambric Cotton",
      sizeFit: "Straight Fit, Below Knee Length",
      washCare: "Hand wash in cold water with gentle detergent.",
      shipping: "Standard dispatch within 48h."
    },
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "kur-02",
    slug: "peach-gold-floral-printed-a-line-kurti",
    name: "Peach & Gold Floral Printed A-Line Kurti",
    category: "kurtis",
    categoryName: "Kurtis",
    price: 1299,
    mrp: 2199,
    discount: 40,
    rating: 4.6,
    reviews: 95,
    isNew: false,
    isBestseller: true,
    inStock: true,
    fabric: "Rayon",
    color: "Peach & Gold",
    colorHex: "#FFDAB9",
    occasion: "casual",
    sizes: ["S", "M", "L", "XL"],
    shortDescription: "Flattering A-line kurti styled with foil floral print and keyhole neckline.",
    description: "Flowy, ultra-soft, and easy to carry all day. Styled with 3/4th sleeves and subtle lace trims.",
    details: {
      fabricMaterial: "Viscose Rayon",
      sizeFit: "A-Line Flared Fit",
      washCare: "Machine wash cold on gentle cycle.",
      shipping: "Free shipping over ₹999."
    },
    images: [
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "kur-03",
    slug: "crimson-red-straight-cut-silk-blend-kurti",
    name: "Crimson Red Straight Cut Silk Blend Kurti",
    category: "kurtis",
    categoryName: "Kurtis",
    price: 2199,
    mrp: 3699,
    discount: 40,
    rating: 4.7,
    reviews: 67,
    isNew: true,
    isBestseller: false,
    inStock: true,
    fabric: "Silk",
    color: "Crimson Red",
    colorHex: "#990000",
    occasion: "festive",
    sizes: ["S", "M", "L", "XL", "XXL"],
    shortDescription: "Rich silk blend kurti with golden thread yoke embroidery and side slits.",
    description: "Add royal punch to festive occasions with this crimson silk tunic featuring intricate threadwork around the neck.",
    details: {
      fabricMaterial: "Raw Silk Blend",
      sizeFit: "Straight Tailored Cut",
      washCare: "Dry Clean Only.",
      shipping: "Ships in 24 hours."
    },
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "kur-04",
    slug: "royal-blue-front-slit-anarkali-kurti",
    name: "Royal Blue Front Slit Anarkali Style Kurti",
    category: "kurtis",
    categoryName: "Kurtis",
    price: 2499,
    mrp: 3999,
    discount: 37,
    rating: 4.8,
    reviews: 112,
    isNew: false,
    isBestseller: true,
    inStock: true,
    fabric: "Georgette",
    color: "Royal Blue",
    colorHex: "#4169E1",
    occasion: "party",
    sizes: ["S", "M", "L", "XL"],
    shortDescription: "High-slit Anarkali kurti embellished with mirror work yoke and flared waist.",
    description: "Flowy georgette Anarkali kurti designed to be paired with straight trousers or legging pants.",
    details: {
      fabricMaterial: "Georgette with Cotton Lining",
      sizeFit: "Anarkali Flare with Front Center Slit",
      washCare: "Dry Clean Preferred.",
      shipping: "Free shipping available."
    },
    images: [
      "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "kur-05",
    slug: "sage-green-block-printed-cotton-mulmul-kurti",
    name: "Sage Green Hand Block Printed Mulmul Kurti",
    category: "kurtis",
    categoryName: "Kurtis",
    price: 1499,
    mrp: 2499,
    discount: 40,
    rating: 4.6,
    reviews: 48,
    isNew: false,
    isBestseller: false,
    inStock: true,
    fabric: "Cotton",
    color: "Sage Green",
    colorHex: "#9DC183",
    occasion: "office",
    sizes: ["XS", "S", "M", "L", "XL"],
    shortDescription: "Super soft Sanganeri block printed Jaipur mulmul cotton tunic.",
    description: "Unmatched comfort in 100% natural breathable mulmul cotton. Features artisanal Jaipur wooden block print motifs.",
    details: {
      fabricMaterial: "Jaipur Mulmul Cotton",
      sizeFit: "Comfort Loose Fit",
      washCare: "Hand wash cold.",
      shipping: "Ships in 1-2 days."
    },
    images: [
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "kur-06",
    slug: "wine-red-embroidered-velvet-festive-kurti",
    name: "Wine Red Embroidered Velvet Festive Kurti",
    category: "kurtis",
    categoryName: "Kurtis",
    price: 2999,
    mrp: 4999,
    discount: 40,
    rating: 4.9,
    reviews: 73,
    isNew: true,
    isBestseller: false,
    inStock: true,
    fabric: "Velvet",
    color: "Wine Red",
    colorHex: "#58111A",
    occasion: "wedding",
    sizes: ["S", "M", "L", "XL"],
    shortDescription: "Luxe plush velvet kurti decorated with gold zardosi embroidery on sleeves.",
    description: "High-grade Micro Velvet tunic that exudes opulent warmth and traditional grace for winter weddings.",
    details: {
      fabricMaterial: "Micro Velvet 9000",
      sizeFit: "Straight Tailored Fit",
      washCare: "Strictly Dry Clean Only.",
      shipping: "Express 2-day delivery."
    },
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop"
    ]
  },

  // KURTA SETS
  {
    id: "set-01",
    slug: "velvet-embroidered-anarkali-kurta-set-with-dupatta",
    name: "Royal Maroon Velvet Anarkali Kurta Set with Organza Dupatta",
    category: "kurta-sets",
    categoryName: "Kurta Sets",
    price: 4999,
    mrp: 8999,
    discount: 44,
    rating: 4.9,
    reviews: 215,
    isNew: true,
    isBestseller: true,
    inStock: true,
    fabric: "Velvet",
    color: "Deep Maroon",
    colorHex: "#6B1D2F",
    occasion: "wedding",
    sizes: ["S", "M", "L", "XL", "XXL"],
    shortDescription: "Complete 3-piece heavy bridal velvet Anarkali suit with gold zardosi threadwork & sheer dupatta.",
    description: "Make an unforgettable statement. Heavy flared velvet Anarkali tunic paired with matching pants and a contrast embroidered organza dupatta.",
    details: {
      fabricMaterial: "Royal Micro Velvet & Pure Organza",
      sizeFit: "Full Flared Anarkali Length with Fitted Trousers",
      washCare: "Dry Clean Only.",
      shipping: "Free Express Shipping included."
    },
    images: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "set-02",
    slug: "dusty-rose-silk-blend-straight-kurta-palazzo-set",
    name: "Dusty Rose Silk Straight Kurta Set with Banarasi Dupatta",
    category: "kurta-sets",
    categoryName: "Kurta Sets",
    price: 3499,
    mrp: 5999,
    discount: 41,
    rating: 4.8,
    reviews: 140,
    isNew: false,
    isBestseller: true,
    inStock: true,
    fabric: "Silk",
    color: "Dusty Rose",
    colorHex: "#DCAE96",
    occasion: "festive",
    sizes: ["XS", "S", "M", "L", "XL"],
    shortDescription: "Subtle metallic shimmer silk straight tunic + palazzos + rich woven Banarasi weave dupatta.",
    description: "Elegance simplified. Soft pastel dusty rose suit embellished with delicate pearl buttons and woven silk dupatta.",
    details: {
      fabricMaterial: "Chanderi Silk Blend + Banarasi Silk Dupatta",
      sizeFit: "Regular Fit, Ankle Length Pants",
      washCare: "Dry Clean Only.",
      shipping: "Standard 3-day delivery."
    },
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "set-03",
    slug: "olive-green-cotton-silk-printed-kurta-pant-set",
    name: "Olive Green Printed Kurta Pant Set with Chiffon Stole",
    category: "kurta-sets",
    categoryName: "Kurta Sets",
    price: 2299,
    mrp: 3899,
    discount: 41,
    rating: 4.7,
    reviews: 86,
    isNew: true,
    isBestseller: false,
    inStock: true,
    fabric: "Cotton Silk",
    color: "Olive Green",
    colorHex: "#556B2F",
    occasion: "office",
    sizes: ["S", "M", "L", "XL", "XXL"],
    shortDescription: "3-piece office & casual wear set with comfortable straight pants and printed scarf dupatta.",
    description: "Versatile 3-piece outfit ideal for long festive days or work celebrations. Breathable cotton blend with gold metallic accents.",
    details: {
      fabricMaterial: "Cotton Silk Blend",
      sizeFit: "Tailored Straight Fit",
      washCare: "Hand wash or gentle machine wash.",
      shipping: "Ships in 24 hours."
    },
    images: [
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "set-04",
    slug: "designer-angrakha-kurta-set-with-sharara",
    name: "Maroon & Gold Angrakha Kurta Set with Tiered Sharara",
    category: "kurta-sets",
    categoryName: "Kurta Sets",
    price: 4299,
    mrp: 7499,
    discount: 42,
    rating: 4.9,
    reviews: 168,
    isNew: false,
    isBestseller: true,
    inStock: true,
    fabric: "Georgette",
    color: "Maroon & Gold",
    colorHex: "#800020",
    occasion: "wedding",
    sizes: ["S", "M", "L", "XL"],
    shortDescription: "Traditional side-tie Angrakha tunic paired with dramatic tiered flared sharara pants.",
    description: "Twirl in style with this dramatic Angrakha sharara suit set. Decorated with dori tassels and intricate gotta patti trims.",
    details: {
      fabricMaterial: "Faux Georgette with Shantoon Lining",
      sizeFit: "Angrakha Overlap Fit with Flared Sharara",
      washCare: "Dry Clean Only.",
      shipping: "Express dispatch."
    },
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "set-05",
    slug: "sky-blue-chanderi-foil-print-kurta-set",
    name: "Sky Blue Chanderi Foil Print Kurta Set",
    category: "kurta-sets",
    categoryName: "Kurta Sets",
    price: 2799,
    mrp: 4599,
    discount: 39,
    rating: 4.6,
    reviews: 79,
    isNew: false,
    isBestseller: false,
    inStock: true,
    fabric: "Chanderi",
    color: "Sky Blue",
    colorHex: "#87CEEB",
    occasion: "party",
    sizes: ["S", "M", "L", "XL"],
    shortDescription: "Fresh powder blue Chanderi silk tunic paired with straight trousers and printed dupatta.",
    description: "Soothing color palette decorated with subtle gold foil highlights. Light, graceful, and festive.",
    details: {
      fabricMaterial: "Chanderi Silk",
      sizeFit: "Straight Regular Fit",
      washCare: "Dry Clean Recommended.",
      shipping: "Ships in 1-2 days."
    },
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "set-06",
    slug: "plum-violet-zari-work-festive-anarkali-set",
    name: "Plum Violet Zari Embroidered Anarkali Suit Set",
    category: "kurta-sets",
    categoryName: "Kurta Sets",
    price: 3999,
    mrp: 6999,
    discount: 42,
    rating: 4.8,
    reviews: 93,
    isNew: true,
    isBestseller: false,
    inStock: true,
    fabric: "Silk",
    color: "Plum Violet",
    colorHex: "#4A0E4E",
    occasion: "festive",
    sizes: ["S", "M", "L", "XL", "XXL"],
    shortDescription: "Full length flared plum purple Anarkali suit set with heavy embroidered neck.",
    description: "Rich jewel-toned Anarkali dress featuring golden zari motifs around sleeve cuffs and chest line.",
    details: {
      fabricMaterial: "Art Silk & Net Dupatta",
      sizeFit: "Floor Length Anarkali Fit",
      washCare: "Dry Clean Only.",
      shipping: "Free express shipping."
    },
    images: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop"
    ]
  },

  // DRESSES
  {
    id: "dre-01",
    slug: "teal-blue-indo-western-georgette-tiered-maxi-dress",
    name: "Teal Blue Indo-Western Georgette Tiered Maxi Dress",
    category: "dresses",
    categoryName: "Dresses",
    price: 2799,
    mrp: 4999,
    discount: 44,
    rating: 4.8,
    reviews: 134,
    isNew: true,
    isBestseller: true,
    inStock: true,
    fabric: "Georgette",
    color: "Teal Blue",
    colorHex: "#008080",
    occasion: "party",
    sizes: ["XS", "S", "M", "L", "XL"],
    shortDescription: "Dramatic tiered flared maxi dress styled with mirror work belt & ethnic jacket cut.",
    description: "Blend tradition with contemporary high fashion. Features multi-tier georgette flares and detachable embroidered waistband.",
    details: {
      fabricMaterial: "Georgette with Soft Crepe Lining",
      sizeFit: "Flared Maxi Dress Length 52 inches",
      washCare: "Dry Clean Recommended.",
      shipping: "Free shipping across India."
    },
    images: [
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dre-02",
    slug: "rust-orange-block-printed-cotton-flared-dress",
    name: "Rust Orange Hand Block Printed Ethnic Flared Dress",
    category: "dresses",
    categoryName: "Dresses",
    price: 1899,
    mrp: 3199,
    discount: 40,
    rating: 4.6,
    reviews: 82,
    isNew: false,
    isBestseller: false,
    inStock: true,
    fabric: "Cotton",
    color: "Rust Orange",
    colorHex: "#B7410E",
    occasion: "casual",
    sizes: ["S", "M", "L", "XL"],
    shortDescription: "Earthy artisan Bagru print 100% pure cotton dress with pocket details.",
    description: "Unwind in organic boho luxury. Hand printed in Rajasthan using eco-friendly vegetable dyes.",
    details: {
      fabricMaterial: "100% Pure Bagru Cotton",
      sizeFit: "Fit & Flare with Side Pockets",
      washCare: "Hand wash separately in cold water.",
      shipping: "Ships in 24 hours."
    },
    images: [
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dre-03",
    slug: "embroidered-silk-fusion-gown-dress-champagne-pink",
    name: "Champagne & Pink Embroidered Silk Fusion Gown Dress",
    category: "dresses",
    categoryName: "Dresses",
    price: 4599,
    mrp: 7999,
    discount: 42,
    rating: 4.9,
    reviews: 108,
    isNew: true,
    isBestseller: true,
    inStock: true,
    fabric: "Silk",
    color: "Champagne & Pink",
    colorHex: "#F4C2C2",
    occasion: "wedding",
    sizes: ["S", "M", "L", "XL"],
    shortDescription: "Opulent silk blend reception gown detailed with gold cutdana and zari work.",
    description: "Designed for grand evening receptions and sangeet parties. Features structured bodice and graceful floor train flare.",
    details: {
      fabricMaterial: "Dupion Silk Blend",
      sizeFit: "Structured Corset Fit with Floor Length Flare",
      washCare: "Dry Clean Only.",
      shipping: "Insured express shipping."
    },
    images: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dre-04",
    slug: "lavender-printed-chiffon-cape-dress",
    name: "Lavender Printed Chiffon Fusion Cape Dress",
    category: "dresses",
    categoryName: "Dresses",
    price: 2999,
    mrp: 4999,
    discount: 40,
    rating: 4.7,
    reviews: 65,
    isNew: false,
    isBestseller: false,
    inStock: true,
    fabric: "Chiffon",
    color: "Lavender",
    colorHex: "#E6E6FA",
    occasion: "party",
    sizes: ["S", "M", "L", "XL"],
    shortDescription: "Dreamy pastel lavender dress paired with sheer attached shoulder cape sleeve drape.",
    description: "Float effortlessly at evening cocktail parties with this cape-overlay ethnic fusion gown.",
    details: {
      fabricMaterial: "Pure Chiffon with Soft Satin Inner",
      sizeFit: "Flowy Body-Skimming Fit",
      washCare: "Dry Clean Only.",
      shipping: "Ships in 2 days."
    },
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dre-05",
    slug: "emerald-green-jacquard-weave-festive-fusion-dress",
    name: "Emerald Green Jacquard Weave Fusion Dress",
    category: "dresses",
    categoryName: "Dresses",
    price: 3699,
    mrp: 5999,
    discount: 38,
    rating: 4.8,
    reviews: 89,
    isNew: false,
    isBestseller: true,
    inStock: true,
    fabric: "Silk",
    color: "Emerald Green",
    colorHex: "#50C878",
    occasion: "festive",
    sizes: ["S", "M", "L", "XL", "XXL"],
    shortDescription: "Rich Jacquard brocade woven dress styled with traditional mandara collar.",
    description: "Jewel green woven dress with golden zari motifs throughout. Perfect balance of traditional fabric and Western silhouette.",
    details: {
      fabricMaterial: "Banarasi Jacquard Silk",
      sizeFit: "Fit & Flare Knee Length",
      washCare: "Dry Clean Only.",
      shipping: "Standard delivery 3 days."
    },
    images: [
      "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dre-06",
    slug: "off-white-indigo-handblock-cotton-tiered-dress",
    name: "Off-White & Indigo Handblock Cotton Tiered Dress",
    category: "dresses",
    categoryName: "Dresses",
    price: 1699,
    mrp: 2799,
    discount: 39,
    rating: 4.5,
    reviews: 51,
    isNew: false,
    isBestseller: false,
    inStock: true,
    fabric: "Cotton",
    color: "Indigo & Off-White",
    colorHex: "#4B0082",
    occasion: "casual",
    sizes: ["XS", "S", "M", "L", "XL"],
    shortDescription: "Authentic Dabu Indigo hand-printed tiered dress with elbow length sleeves.",
    description: "Chic day dress made with ancient indigo handblock print techniques from Akola village.",
    details: {
      fabricMaterial: "100% Indigo Cotton",
      sizeFit: "Tiered A-Line Fit",
      washCare: "Wash separately in cold water.",
      shipping: "Ships in 24 hours."
    },
    images: [
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop"
    ]
  },

  // DUPATTAS
  {
    id: "dup-01",
    slug: "royal-banarasi-silk-heavy-brocade-dupatta-ruby-red",
    name: "Royal Banarasi Pure Silk Heavy Brocade Dupatta",
    category: "dupattas",
    categoryName: "Dupattas",
    price: 2499,
    mrp: 4499,
    discount: 44,
    rating: 4.9,
    reviews: 178,
    isNew: true,
    isBestseller: true,
    inStock: true,
    fabric: "Silk",
    color: "Ruby Red & Gold",
    colorHex: "#9B111E",
    occasion: "wedding",
    sizes: ["Free Size"],
    shortDescription: "Authentic heavy Banarasi Katan silk dupatta with rich gold zari Kadwa weave.",
    description: "Transform any plain suit or lehenga instantly into royal bridal wear with this heirloom Banarasi silk dupatta.",
    details: {
      fabricMaterial: "Pure Banarasi Katan Silk",
      sizeFit: "Length: 2.5 meters, Width: 36 inches",
      washCare: "Dry Clean Only.",
      shipping: "Free Express Shipping."
    },
    images: [
      "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dup-02",
    slug: "phulkari-hand-embroidered-chiffon-dupatta-multicolor",
    name: "Amritsari Phulkari Hand Embroidered Chiffon Dupatta",
    category: "dupattas",
    categoryName: "Dupattas",
    price: 1599,
    mrp: 2799,
    discount: 42,
    rating: 4.8,
    reviews: 122,
    isNew: false,
    isBestseller: true,
    inStock: true,
    fabric: "Chiffon",
    color: "Multicolor",
    colorHex: "#FF007F",
    occasion: "festive",
    sizes: ["Free Size"],
    shortDescription: "Vibrant traditional Punjabi Phulkari silk thread embroidery on soft chiffon fabric.",
    description: "Handcrafted by women artisans in Punjab. Geometric floral motifs embroidered using untwisted silk threads.",
    details: {
      fabricMaterial: "Chiffon with Silk Pat Thread Embroidery",
      sizeFit: "Length: 2.4 meters",
      washCare: "Dry Clean Preferred.",
      shipping: "Ships in 24 hours."
    },
    images: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dup-03",
    slug: "organza-floral-print-dupatta-with-scallop-border-soft-pink",
    name: "Organza Floral Print Dupatta with Scalloped Zari Lace",
    category: "dupattas",
    categoryName: "Dupattas",
    price: 1299,
    mrp: 2199,
    discount: 40,
    rating: 4.7,
    reviews: 75,
    isNew: true,
    isBestseller: false,
    inStock: true,
    fabric: "Organza",
    color: "Soft Pink",
    colorHex: "#FFB6C1",
    occasion: "party",
    sizes: ["Free Size"],
    shortDescription: "Pastel botanical organza drape finished with hand-cut scalloped zari lace edges.",
    description: "Light as air, featuring hand-painted watercolor floral artwork across ethereal organza silk.",
    details: {
      fabricMaterial: "Sheer Organza Silk",
      sizeFit: "Length: 2.4 meters",
      washCare: "Gentle Hand Wash or Dry Clean.",
      shipping: "Standard delivery."
    },
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dup-04",
    slug: "bandhani-silk-tie-dye-heavy-dupatta-maroon-yellow",
    name: "Bandhani Silk Tie & Dye Heavy Dupatta with Gotta Work",
    category: "dupattas",
    categoryName: "Dupattas",
    price: 1799,
    mrp: 2999,
    discount: 40,
    rating: 4.8,
    reviews: 64,
    isNew: false,
    isBestseller: false,
    inStock: true,
    fabric: "Silk",
    color: "Maroon & Yellow",
    colorHex: "#800000",
    occasion: "festive",
    sizes: ["Free Size"],
    shortDescription: "Authentic Gujarati Bandhej tie-and-dye silk drape with metallic gotta patti borders.",
    description: "Artisanal hand-knotted Bandhani from Kutch, Gujarat. Vibrant colors that spark festive joy.",
    details: {
      fabricMaterial: "Gaji Silk",
      sizeFit: "Length: 2.5 meters",
      washCare: "Dry Clean Only.",
      shipping: "Ships in 2 days."
    },
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dup-05",
    slug: "velvet-embroidered-zardosi-dupatta-black-gold",
    name: "Midnight Black Velvet Zardosi Embroidered Dupatta",
    category: "dupattas",
    categoryName: "Dupattas",
    price: 2199,
    mrp: 3699,
    discount: 40,
    rating: 4.9,
    reviews: 87,
    isNew: false,
    isBestseller: true,
    inStock: true,
    fabric: "Velvet",
    color: "Black & Gold",
    colorHex: "#1C1917",
    occasion: "wedding",
    sizes: ["Free Size"],
    shortDescription: "Luxurious plush black velvet stole featuring gold bullion thread embroidery.",
    description: "Opulent heavy velvet shawl dupatta designed to keep you warm and regal at winter weddings.",
    details: {
      fabricMaterial: "Micro Velvet 9000",
      sizeFit: "Length: 2.3 meters",
      washCare: "Dry Clean Only.",
      shipping: "Express dispatch."
    },
    images: [
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=900&auto=format&fit=crop"
    ]
  },
  {
    id: "dup-06",
    slug: "chanderi-silk-zari-work-dupatta-ivory-gold",
    name: "Ivory & Gold Chanderi Silk Zari Work Dupatta",
    category: "dupattas",
    categoryName: "Dupattas",
    price: 1199,
    mrp: 1999,
    discount: 40,
    rating: 4.6,
    reviews: 43,
    isNew: false,
    isBestseller: false,
    inStock: true,
    fabric: "Cotton Silk",
    color: "Ivory & Gold",
    colorHex: "#FFFDD0",
    occasion: "office",
    sizes: ["Free Size"],
    shortDescription: "Elegant ivory Chanderi weave stole with gold zari stripe weaves & tassel drops.",
    description: "Understated elegance that elevates any pastel kurta set or white shirt outfit.",
    details: {
      fabricMaterial: "Chanderi Cotton Silk Blend",
      sizeFit: "Length: 2.4 meters",
      washCare: "Hand Wash Cold.",
      shipping: "Ships in 24 hours."
    },
    images: [
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=900&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=900&auto=format&fit=crop"
    ]
  }
];

export const reviewsData = [
  {
    id: 1,
    name: "Ananya Sharma",
    city: "New Delhi",
    rating: 5,
    review: "The Kanjivaram Silk Saree I ordered for my sister's wedding was beyond gorgeous! Pure silk feel, heavy golden zari work, and fast 2-day delivery. VANYA has earned a lifelong customer.",
    date: "12 August 2026",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
  },
  {
    id: 2,
    name: "Priyanka Roy",
    city: "Kolkata",
    rating: 5,
    review: "Loved the Lucknowi Chikankari Kurti. The hand embroidery detail is so delicate and pure cotton is so comfortable in hot weather. Fits true to size!",
    date: "05 August 2026",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop"
  },
  {
    id: 3,
    name: "Meera Patel",
    city: "Ahmedabad",
    rating: 5,
    review: "The Velvet Anarkali Kurta Set was stunning! I wore it to a sangeet function and received endless compliments. Packaging was premium like high-end luxury boutiques.",
    date: "28 July 2026",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop"
  },
  {
    id: 4,
    name: "Dr. Kavita Reddy",
    city: "Hyderabad",
    rating: 5,
    review: "Great customer care and super easy exchange when I needed a different size. The fabric quality of the dresses and sarees is authentic 100%. Highly recommended!",
    date: "18 July 2026",
    verified: true,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop"
  }
];

export const instagramPosts = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=500&auto=format&fit=crop",
    likes: "2.4k",
    tag: "@vanya.official"
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=500&auto=format&fit=crop",
    likes: "1.8k",
    tag: "@vanya.official"
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=500&auto=format&fit=crop",
    likes: "3.1k",
    tag: "@vanya.official"
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=500&auto=format&fit=crop",
    likes: "4.2k",
    tag: "@vanya.official"
  },
  {
    id: 5,
    image: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=500&auto=format&fit=crop",
    likes: "2.9k",
    tag: "@vanya.official"
  }
];
