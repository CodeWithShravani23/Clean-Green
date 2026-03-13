const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

// Seed a default catalog if empty so the marketplace works out-of-the-box
const seedIfEmpty = async () => {
  const count = await Product.countDocuments();
  if (count > 0) return;

  const demoProducts = [
    {
      name: 'Recycled Plastic Tote Bag',
      category: 'Fashion',
      description: 'Durable everyday tote made from 100% recycled plastic bottles.',
      price: 799,
      rating: 4.8,
      reviewsCount: 124,
      imageUrl:
        'https://images.pexels.com/photos/3738086/pexels-photo-3738086.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Best Seller',
      tags: ['plastic', 'bag', 'everyday'],
      ecoScore: 92,
    },
    {
      name: 'Upcycled Wood Coffee Table',
      category: 'Furniture',
      description: 'Minimal coffee table crafted from reclaimed industrial pallets.',
      price: 5499,
      rating: 4.9,
      reviewsCount: 89,
      imageUrl:
        'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Limited Stock',
      tags: ['wood', 'living-room'],
      ecoScore: 88,
    },
    {
      name: 'Recycled Paper Notebook Set',
      category: 'Stationery',
      description: 'Set of 3 A5 notebooks made from 100% post-consumer recycled paper.',
      price: 399,
      rating: 4.7,
      reviewsCount: 203,
      imageUrl:
        'https://images.pexels.com/photos/4144221/pexels-photo-4144221.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Student Favourite',
      tags: ['paper', 'notebook', 'office'],
      ecoScore: 95,
    },
    {
      name: 'Glass Bottle Lamp',
      category: 'Home Decor',
      description: 'Warm bedside lamp created from discarded glass bottles.',
      price: 1399,
      rating: 4.6,
      reviewsCount: 57,
      imageUrl:
        'https://images.pexels.com/photos/112811/pexels-photo-112811.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Handmade',
      tags: ['glass', 'lamp', 'lighting'],
      ecoScore: 90,
    },
    {
      name: 'Recycled Denim Backpack',
      category: 'Fashion',
      description: 'Everyday roll-top backpack stitched from surplus denim.',
      price: 2299,
      rating: 4.5,
      reviewsCount: 76,
      imageUrl:
        'https://images.pexels.com/photos/3738085/pexels-photo-3738085.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'New',
      tags: ['denim', 'backpack'],
      ecoScore: 86,
    },
    {
      name: 'Recycled Rubber Planter Set',
      category: 'Home & Garden',
      description: 'Outdoor planter set made from recycled tyre rubber.',
      price: 1599,
      rating: 4.4,
      reviewsCount: 61,
      imageUrl:
        'https://images.pexels.com/photos/450326/pexels-photo-450326.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Outdoor',
      tags: ['garden', 'rubber'],
      ecoScore: 89,
    },
    {
      name: 'Upcycled Metal Wall Art',
      category: 'Home Decor',
      description: 'Statement wall art fashioned from scrap metal sheets.',
      price: 3199,
      rating: 4.6,
      reviewsCount: 42,
      imageUrl:
        'https://images.pexels.com/photos/462235/pexels-photo-462235.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Gallery Pick',
      tags: ['metal', 'wall-art'],
      ecoScore: 87,
    },
    {
      name: 'Recycled Cotton Throw Blanket',
      category: 'Home Decor',
      description: 'Soft woven blanket using recycled cotton yarn.',
      price: 1899,
      rating: 4.9,
      reviewsCount: 131,
      imageUrl:
        'https://images.pexels.com/photos/1451471/pexels-photo-1451471.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Cozy Pick',
      tags: ['cotton', 'living-room'],
      ecoScore: 93,
    },
    {
      name: 'Recycled Plastic Storage Crates',
      category: 'Home & Garden',
      description: 'Stackable storage crates made from mixed recycled plastics.',
      price: 999,
      rating: 4.3,
      reviewsCount: 64,
      imageUrl:
        'https://images.pexels.com/photos/3738087/pexels-photo-3738087.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Popular',
      tags: ['storage', 'plastic'],
      ecoScore: 85,
    },
    {
      name: 'Recycled Paper Desk Organizer',
      category: 'Stationery',
      description: 'Modular desk organizer pressed from recycled paper pulp.',
      price: 549,
      rating: 4.2,
      reviewsCount: 38,
      imageUrl:
        'https://images.pexels.com/photos/4475925/pexels-photo-4475925.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Workspace',
      tags: ['office', 'organizer'],
      ecoScore: 91,
    },
    {
      name: 'Upcycled Tyre Lounge Chair',
      category: 'Furniture',
      description: 'Bold lounge chair structure using upcycled tyres and wood.',
      price: 6299,
      rating: 4.5,
      reviewsCount: 22,
      imageUrl:
        'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Designer',
      tags: ['tyre', 'chair'],
      ecoScore: 88,
    },
    {
      name: 'Recycled PET Cushion Covers',
      category: 'Home Decor',
      description: 'Set of 4 cushion covers woven from recycled PET yarn.',
      price: 1299,
      rating: 4.6,
      reviewsCount: 97,
      imageUrl:
        'https://images.pexels.com/photos/1866148/pexels-photo-1866148.jpeg?auto=compress&cs=tinysrgb&w=1200',
      badgeLabel: 'Eco Cozy',
      tags: ['pet', 'cushion'],
      ecoScore: 90,
    },
  ];

  await Product.insertMany(demoProducts);
};

// @desc    Get all recycled products (public marketplace)
// @route   GET /api/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res) => {
  await seedIfEmpty();

  const { category } = req.query;
  const filter = {};
  if (category) {
    filter.category = category;
  }

  const products = await Product.find(filter).sort('-createdAt');
  res.status(200).json(new ApiResponse(200, products));
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json(new ApiResponse(404, null, 'Product not found'));
  }
  res.status(200).json(new ApiResponse(200, product));
});

