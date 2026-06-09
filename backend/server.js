require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const Product = require('./models/Product');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Connect MongoDB + auto-seed
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    const count = await Product.countDocuments();
    if (count === 0) {
      console.log('Seeding 20 products...');
      await seedProducts();
    } else {
      console.log(count + ' products in DB');
    }
  })
  .catch(err => console.error('MongoDB error:', err));

async function seedProducts() {
  const items = [
    { name: "Royal Gold Watch", price: 1299, oldPrice: 1799, category: "Watches", description: "18K gold plated luxury timepiece with sapphire crystal glass and Swiss movement.", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500", badge: "Bestseller", rating: 5, reviews: 128 },
    { name: "Diamond Necklace", price: 2499, oldPrice: 3200, category: "Jewelry", description: "Sterling silver necklace adorned with premium cut diamonds.", image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500", badge: "New", rating: 5, reviews: 87 },
    { name: "Velvet Handbag", price: 899, oldPrice: 1200, category: "Bags", description: "Italian leather luxury handbag with gold hardware accents.", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500", badge: "Sale", rating: 4, reviews: 214 },
    { name: "Silk Evening Dress", price: 649, oldPrice: 950, category: "Clothing", description: "Pure silk floor-length evening gown with elegant draping.", image: "https://images.unsplash.com/photo-1566479179817-82cb6d6d7ede?w=500", badge: "Trending", rating: 5, reviews: 56 },
    { name: "Sapphire Ring", price: 1850, oldPrice: 2400, category: "Jewelry", description: "14K white gold ring featuring a natural Ceylon sapphire.", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500", badge: "Exclusive", rating: 5, reviews: 43 },
    { name: "Cashmere Coat", price: 1100, oldPrice: 1500, category: "Clothing", description: "100% pure cashmere overcoat with hand-stitched details.", image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=500", badge: "Premium", rating: 4, reviews: 92 },
    { name: "Crystal Perfume", price: 320, oldPrice: 450, category: "Beauty", description: "Swarovski crystal bottle with exclusive oriental fragrance blend.", image: "https://images.unsplash.com/photo-1541643600914-78b084683702?w=500", badge: "Luxury", rating: 5, reviews: 175 },
    { name: "Leather Oxford Shoes", price: 780, oldPrice: 1050, category: "Shoes", description: "Handcrafted Italian leather Oxford shoes with Goodyear welt construction.", image: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=500", badge: "Classic", rating: 5, reviews: 63 },
    { name: "Pearl Earrings", price: 599, oldPrice: 799, category: "Jewelry", description: "South Sea cultured pearl drop earrings set in 18K gold.", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500", badge: "Elegant", rating: 4, reviews: 108 },
    { name: "Designer Sunglasses", price: 450, oldPrice: 620, category: "Accessories", description: "Hand-polished acetate frames with polarized UV400 lenses.", image: "https://images.unsplash.com/photo-1473496169904-658ba7574b0d?w=500", badge: "Iconic", rating: 5, reviews: 234 },
    { name: "Platinum Bracelet", price: 3200, oldPrice: 4100, category: "Jewelry", description: "Solid platinum chain bracelet with diamond-cut links.", image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=500", badge: "Rare", rating: 5, reviews: 29 },
    { name: "Silk Scarf", price: 280, oldPrice: 380, category: "Accessories", description: "100% silk scarf with hand-rolled edges and exclusive print design.", image: "https://images.unsplash.com/photo-1601762603339-fd61e28b698a?w=500", badge: "New", rating: 4, reviews: 147 },
    { name: "Caviar Face Cream", price: 390, oldPrice: 520, category: "Beauty", description: "Anti-aging face cream enriched with caviar extract and 24K gold.", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500", badge: "Beauty", rating: 5, reviews: 312 },
    { name: "Exotic Leather Belt", price: 520, oldPrice: 700, category: "Accessories", description: "Genuine crocodile leather belt with 18K gold-plated buckle.", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500", badge: "Exotic", rating: 4, reviews: 78 },
    { name: "Monogram Wallet", price: 395, oldPrice: 550, category: "Accessories", description: "Full-grain leather bifold wallet with custom monogram stitching.", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500", badge: "Personalized", rating: 5, reviews: 189 },
    { name: "Embroidered Blazer", price: 875, oldPrice: 1200, category: "Clothing", description: "Hand-embroidered silk blazer with gold thread detailing.", image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500", badge: "Artisan", rating: 4, reviews: 45 },
    { name: "Suede Chelsea Boots", price: 695, oldPrice: 950, category: "Shoes", description: "Premium suede Chelsea boots with leather sole and elasticated side panels.", image: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=500", badge: "Trending", rating: 5, reviews: 91 },
    { name: "Oud Perfume Collection", price: 580, oldPrice: 780, category: "Beauty", description: "Set of 3 exclusive oud-based fragrances from the Arabian Peninsula.", image: "https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=500", badge: "Collection", rating: 5, reviews: 203 },
    { name: "Gold Cufflinks", price: 420, oldPrice: 580, category: "Accessories", description: "18K yellow gold cufflinks with onyx stone inlay.", image: "https://images.unsplash.com/photo-1594938298603-4b2a6d6d7c71?w=500", badge: "Formal", rating: 4, reviews: 67 },
    { name: "Emerald Pendant", price: 2100, oldPrice: 2800, category: "Jewelry", description: "Colombian emerald pendant set in 18K white gold with diamond halo.", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500", badge: "Exclusive", rating: 5, reviews: 38 }
  ];
  await Product.insertMany(items);
  console.log('20 products seeded!');
}

// API
app.get('/api/products', async (req, res) => {
  try {
    const { category, search, sort } = req.query;
    let query = {};
    if (category && category !== 'All') query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    let sortOption = { createdAt: -1 };
    if (sort === 'price-asc') sortOption = { price: 1 };
    else if (sort === 'price-desc') sortOption = { price: -1 };

    const products = await Product.find(query).sort(sortOption);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/categories', async (req, res) => {
  try {
    const cats = await Product.distinct('category');
    res.json(['All', ...cats]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => console.log('Server running on port ' + PORT));
