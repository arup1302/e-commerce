const mongoose = require("mongoose")
require("dotenv").config()

const Category = require("./models/Category")
const Product = require("./models/Product")
const User = require("./models/User")

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/ecommerce"

const categories = [
  {
    name: "Electronics",
    slug: "electronics",
    icon: "laptop",
    description: "Phones, laptops, gadgets and more",
  },
  {
    name: "Clothing",
    slug: "clothing",
    icon: "shirt",
    description: "Fashion for men, women and kids",
  },
  {
    name: "Home & Garden",
    slug: "home-garden",
    icon: "home",
    description: "Furniture, decor and garden supplies",
  },
  {
    name: "Sports",
    slug: "sports",
    icon: "fitness",
    description: "Sports equipment and activewear",
  },
  {
    name: "Books",
    slug: "books",
    icon: "book",
    description: "Books, ebooks and audiobooks",
  },
  {
    name: "Beauty",
    slug: "beauty",
    icon: "sparkles",
    description: "Skincare, makeup and fragrances",
  },
  {
    name: "Toys",
    slug: "toys",
    icon: "game-controller",
    description: "Toys and games for all ages",
  },
  {
    name: "Food & Beverages",
    slug: "food-beverages",
    icon: "cafe",
    description: "Gourmet food and drinks",
  },
]

const products = [
  // Electronics
  {
    name: "iPhone 15 Pro",
    description:
      "Latest Apple smartphone with A17 Pro chip, titanium design, and advanced camera system.",
    price: 999.99,
    originalPrice: 1099.99,
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400",
    category: "electronics",
    stock: 50,
    rating: 4.8,
    reviewCount: 1250,
    featured: true,
  },
  {
    name: 'MacBook Pro 14"',
    description:
      "Powerful laptop with M3 Pro chip, stunning Liquid Retina XDR display.",
    price: 1999.99,
    originalPrice: 2199.99,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400",
    category: "electronics",
    stock: 30,
    rating: 4.9,
    reviewCount: 890,
    featured: true,
  },
  {
    name: "Sony WH-1000XM5",
    description: "Industry-leading noise canceling wireless headphones.",
    price: 349.99,
    originalPrice: 399.99,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    category: "electronics",
    stock: 100,
    rating: 4.7,
    reviewCount: 2150,
  },
  {
    name: "iPad Air",
    description: "10.9-inch Liquid Retina display with M1 chip.",
    price: 599.99,
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400",
    category: "electronics",
    stock: 75,
    rating: 4.6,
    reviewCount: 680,
  },
  {
    name: 'Samsung 4K Smart TV 55"',
    description: "Crystal clear 4K resolution with smart features.",
    price: 699.99,
    originalPrice: 899.99,
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400",
    category: "electronics",
    stock: 25,
    rating: 4.5,
    reviewCount: 1420,
  },

  // Clothing
  {
    name: "Classic Denim Jacket",
    description: "Timeless denim jacket perfect for any casual outfit.",
    price: 79.99,
    originalPrice: 99.99,
    image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400",
    category: "clothing",
    stock: 200,
    rating: 4.4,
    reviewCount: 320,
  },
  {
    name: "Premium Cotton T-Shirt",
    description: "100% organic cotton, comfortable everyday wear.",
    price: 29.99,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
    category: "clothing",
    stock: 500,
    rating: 4.3,
    reviewCount: 890,
    featured: true,
  },
  {
    name: "Slim Fit Chinos",
    description: "Modern slim fit chinos in versatile colors.",
    price: 59.99,
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400",
    category: "clothing",
    stock: 150,
    rating: 4.2,
    reviewCount: 445,
  },
  {
    name: "Running Sneakers",
    description: "Lightweight and breathable running shoes.",
    price: 129.99,
    originalPrice: 159.99,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
    category: "clothing",
    stock: 100,
    rating: 4.6,
    reviewCount: 1230,
    featured: true,
  },
  {
    name: "Wool Blend Sweater",
    description: "Cozy wool blend sweater for cold weather.",
    price: 89.99,
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400",
    category: "clothing",
    stock: 80,
    rating: 4.5,
    reviewCount: 210,
  },

  // Home & Garden
  {
    name: "Modern Floor Lamp",
    description: "Elegant floor lamp with adjustable brightness.",
    price: 149.99,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400",
    category: "home-garden",
    stock: 60,
    rating: 4.4,
    reviewCount: 178,
  },
  {
    name: "Ceramic Plant Pot Set",
    description: "Set of 3 minimalist ceramic pots for indoor plants.",
    price: 39.99,
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400",
    category: "home-garden",
    stock: 120,
    rating: 4.7,
    reviewCount: 342,
  },
  {
    name: "Memory Foam Pillow",
    description: "Ergonomic memory foam pillow for better sleep.",
    price: 49.99,
    originalPrice: 69.99,
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400",
    category: "home-garden",
    stock: 200,
    rating: 4.5,
    reviewCount: 892,
    featured: true,
  },
  {
    name: "Stainless Steel Cookware Set",
    description: "10-piece professional cookware set.",
    price: 299.99,
    originalPrice: 399.99,
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400",
    category: "home-garden",
    stock: 40,
    rating: 4.8,
    reviewCount: 567,
  },

  // Sports
  {
    name: "Yoga Mat Premium",
    description: "Extra thick non-slip yoga mat with carrying strap.",
    price: 39.99,
    image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400",
    category: "sports",
    stock: 150,
    rating: 4.6,
    reviewCount: 723,
    featured: true,
  },
  {
    name: "Adjustable Dumbbell Set",
    description: "5-50 lb adjustable dumbbells for home gym.",
    price: 349.99,
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400",
    category: "sports",
    stock: 35,
    rating: 4.7,
    reviewCount: 412,
  },
  {
    name: "Fitness Tracker Watch",
    description: "Advanced fitness tracking with heart rate monitor.",
    price: 199.99,
    originalPrice: 249.99,
    image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400",
    category: "sports",
    stock: 80,
    rating: 4.4,
    reviewCount: 1089,
  },
  {
    name: "Resistance Bands Set",
    description: "5 resistance levels for versatile workouts.",
    price: 24.99,
    image: "https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=400",
    category: "sports",
    stock: 300,
    rating: 4.3,
    reviewCount: 654,
  },

  // Books
  {
    name: "The Art of Programming",
    description: "Comprehensive guide to modern software development.",
    price: 49.99,
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400",
    category: "books",
    stock: 100,
    rating: 4.8,
    reviewCount: 234,
    featured: true,
  },
  {
    name: "Mindfulness Collection",
    description: "Box set of 5 bestselling mindfulness books.",
    price: 79.99,
    originalPrice: 99.99,
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400",
    category: "books",
    stock: 50,
    rating: 4.6,
    reviewCount: 189,
  },
  {
    name: "Cooking Masterclass",
    description: "Learn to cook like a professional chef.",
    price: 34.99,
    image: "https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=400",
    category: "books",
    stock: 80,
    rating: 4.5,
    reviewCount: 321,
  },

  // Beauty
  {
    name: "Vitamin C Serum",
    description: "Brightening serum with 20% Vitamin C.",
    price: 29.99,
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400",
    category: "beauty",
    stock: 200,
    rating: 4.7,
    reviewCount: 1567,
  },
  {
    name: "Luxury Skincare Set",
    description: "Complete skincare routine in one box.",
    price: 149.99,
    originalPrice: 199.99,
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400",
    category: "beauty",
    stock: 60,
    rating: 4.8,
    reviewCount: 423,
    featured: true,
  },
  {
    name: "Natural Perfume Collection",
    description: "Set of 4 natural essential oil perfumes.",
    price: 89.99,
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=400",
    category: "beauty",
    stock: 45,
    rating: 4.4,
    reviewCount: 287,
  },

  // Toys
  {
    name: "Building Blocks Set",
    description: "500 piece creative building blocks for kids.",
    price: 44.99,
    image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400",
    category: "toys",
    stock: 150,
    rating: 4.9,
    reviewCount: 892,
    featured: true,
  },
  {
    name: "Remote Control Car",
    description: "High-speed RC car with rechargeable battery.",
    price: 59.99,
    originalPrice: 79.99,
    image: "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=400",
    category: "toys",
    stock: 80,
    rating: 4.5,
    reviewCount: 345,
  },
  {
    name: "Educational Board Games",
    description: "Collection of 3 educational board games.",
    price: 39.99,
    image: "https://images.unsplash.com/photo-1632501641765-e568d28b0015?w=400",
    category: "toys",
    stock: 100,
    rating: 4.6,
    reviewCount: 234,
  },

  // Food & Beverages
  {
    name: "Gourmet Coffee Bundle",
    description: "Selection of 5 premium single-origin coffees.",
    price: 54.99,
    image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400",
    category: "food-beverages",
    stock: 100,
    rating: 4.7,
    reviewCount: 567,
    featured: true,
  },
  {
    name: "Organic Tea Collection",
    description: "12 varieties of organic loose leaf tea.",
    price: 34.99,
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400",
    category: "food-beverages",
    stock: 120,
    rating: 4.5,
    reviewCount: 289,
  },
  {
    name: "Artisan Chocolate Box",
    description: "Handcrafted Belgian chocolates assortment.",
    price: 44.99,
    originalPrice: 54.99,
    image: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=400",
    category: "food-beverages",
    stock: 75,
    rating: 4.8,
    reviewCount: 412,
  },
]

const testUser = {
  email: "test@example.com",
  password: "password123",
  name: "Test User",
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log("Connected to MongoDB")

    // Clear existing data
    console.log("Clearing existing data...")
    await Category.deleteMany({})
    await Product.deleteMany({})

    // Create categories
    console.log("Creating categories...")
    const createdCategories = await Category.insertMany(categories)
    console.log(`Created ${createdCategories.length} categories`)

    // Create category map
    const categoryMap = {}
    createdCategories.forEach((cat) => {
      categoryMap[cat.slug] = cat._id
    })

    // Create products with category references
    console.log("Creating products...")
    const productsWithCategories = products.map((product) => ({
      ...product,
      category: categoryMap[product.category],
    }))

    const createdProducts = await Product.insertMany(productsWithCategories)
    console.log(`Created ${createdProducts.length} products`)

    // Create test user if not exists
    console.log("Creating test user...")
    const existingUser = await User.findOne({ email: testUser.email })
    if (!existingUser) {
      await User.create(testUser)
      console.log(
        "Test user created (email: test@example.com, password: password123)",
      )
    } else {
      console.log("Test user already exists")
    }

    console.log("\n✅ Seed completed successfully!")
    console.log("\nSummary:")
    console.log(`- ${createdCategories.length} categories`)
    console.log(`- ${createdProducts.length} products`)
    console.log("- 1 test user")

    process.exit(0)
  } catch (error) {
    console.error("Seed error:", error)
    process.exit(1)
  }
}

seed()
