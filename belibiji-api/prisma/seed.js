// prisma/seed.js
import { Prisma } from '@prisma/client';
import prisma from '../src/config/db.js';
import bcrypt from "bcryptjs";
import "dotenv/config";
const hash = (plain) => bcrypt.hashSync(plain, 10);

async function main() {
  // Clean in dependency order
  await prisma.productReview.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.order.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.conservationCampaign.deleteMany();
  await prisma.product.deleteMany();
  await prisma.warehouse.deleteMany();
  await prisma.seedVariety.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.user.deleteMany();

  // Users
  const [
    admin,
    cust1,
    cust2,
    cust3,
    cust4,
    cust5,
    cust6,
    cust7,
    cust8,
    petani1,
    petani2,
  ] =
    await prisma.user.createManyAndReturn({
      data: [
        {
          name: "Admin BeliBiji",
          email: "admin@belibiji.id",
          password: hash("Admin123"),
          role: "ADMIN",
          phone: "081200000001",
          city: "Jakarta",
          province: "DKI Jakarta",
          address: "Jl. MH Thamrin No. 1",
        },
        {
          name: "Dewi Lestari",
          email: "dewi@contoh.id",
          password: hash("Password123"),
          role: "CUSTOMER",
          phone: "081200000002",
          city: "Bandung",
          province: "Jawa Barat",
          address: "Jl. Braga No. 10",
        },
        {
          name: "Rizky Pratama",
          email: "rizky@contoh.id",
          password: hash("Password123"),
          role: "CUSTOMER",
          phone: "081200000003",
          city: "Surabaya",
          province: "Jawa Timur",
          address: "Jl. Tunjungan No. 8",
        },
        {
          name: "Sari Handayani",
          email: "sari@contoh.id",
          password: hash("Password123"),
          role: "CUSTOMER",
          phone: "081200000004",
          city: "Yogyakarta",
          province: "DI Yogyakarta",
          address: "Jl. Malioboro No. 12",
        },
        {
          name: "Andi Saputra",
          email: "andi@contoh.id",
          password: hash("Password123"),
          role: "CUSTOMER",
          phone: "081200000005",
          city: "Semarang",
          province: "Jawa Tengah",
          address: "Jl. Pandanaran No. 5",
        },
        {
          name: "Nadia Putri",
          email: "nadia@contoh.id",
          password: hash("Password123"),
          role: "CUSTOMER",
          phone: "081200000008",
          city: "Denpasar",
          province: "Bali",
          address: "Jl. Teuku Umar No. 7",
        },
        {
          name: "Bagus Prakoso",
          email: "bagus@contoh.id",
          password: hash("Password123"),
          role: "CUSTOMER",
          phone: "081200000009",
          city: "Solo",
          province: "Jawa Tengah",
          address: "Jl. Slamet Riyadi No. 21",
        },
        {
          name: "Citra Ayu",
          email: "citra@contoh.id",
          password: hash("Password123"),
          role: "CUSTOMER",
          phone: "081200000010",
          city: "Makassar",
          province: "Sulawesi Selatan",
          address: "Jl. Pengayoman No. 3",
        },
        {
          name: "Fajar Hidayat",
          email: "fajar@contoh.id",
          password: hash("Password123"),
          role: "CUSTOMER",
          phone: "081200000011",
          city: "Medan",
          province: "Sumatera Utara",
          address: "Jl. Gatot Subroto No. 18",
        },
        {
          name: "Pak Slamet",
          email: "slamet@petani.id",
          password: hash("Petani123"),
          role: "PETANI",
          phone: "081200000006",
          city: "Magelang",
          province: "Jawa Tengah",
          address: "Dusun Ngadirejo",
        },
        {
          name: "Bu Siti",
          email: "siti@petani.id",
          password: hash("Petani123"),
          role: "PETANI",
          phone: "081200000007",
          city: "Malang",
          province: "Jawa Timur",
          address: "Dusun Tumpang",
        },
      ],
    });

  // Suppliers
  const [supplier1, supplier2] = await prisma.supplier.createManyAndReturn({
    data: [
      {
        userId: petani1.userId,
        farmName: "Kebun Subur Makmur",
        farmLocation: "Magelang",
        verificationStatus: "verified",
      },
      {
        userId: petani2.userId,
        farmName: "Ladang Sejahtera",
        farmLocation: "Malang",
        verificationStatus: "pending",
      },
    ],
  });

  // Seed Varieties
  const varieties = await prisma.seedVariety.createManyAndReturn({
    data: [
      {
        name: "Cabai Rawit Hijau",
        plantType: "Capsicum frutescens",
        originRegion: "Jawa Tengah",
        conservationStatus: "stable",
        description: "Pedas, cocok untuk dataran rendah.",
      },
      {
        name: "Padi Rojolele",
        plantType: "Oryza sativa",
        originRegion: "Klaten",
        conservationStatus: "protected",
        description: "Aroma wangi, tekstur pulen.",
      },
      {
        name: "Tomat Permata",
        plantType: "Solanum lycopersicum",
        originRegion: "Bandung",
        conservationStatus: "stable",
        description: "Ukuran sedang, rasa manis-asam.",
      },
      {
        name: "Bayam Merah",
        plantType: "Amaranthus tricolor",
        originRegion: "Jawa Barat",
      },
      {
        name: "Kangkung Lombok",
        plantType: "Ipomoea aquatica",
        originRegion: "NTB",
      },
      {
        name: "Jagung Manis",
        plantType: "Zea mays",
        originRegion: "Jawa Timur",
      },
      {
        name: "Bawang Merah Brebes",
        plantType: "Allium cepa",
        originRegion: "Brebes",
      },
      {
        name: "Selada Romaine",
        plantType: "Lactuca sativa",
        originRegion: "Bandung",
      },
    ],
  });

  // Warehouses
  const [wh1, wh2] = await prisma.warehouse.createManyAndReturn({
    data: [
      { name: "Gudang Jakarta", location: "Cakung, Jakarta Timur" },
      { name: "Gudang Surabaya", location: "Rungkut, Surabaya" },
    ],
  });

  // Products
  const products = await prisma.product.createManyAndReturn({
    data: [
      {
        supplierId: supplier1.supplierId,
        varietyId: varieties[0].varietyId,
        warehouseId: wh1.warehouseId,
        productName: "Cabai Rawit Hijau 1kg",
        category: "vegetable",
        status: "ready",
        price: new Prisma.Decimal("38000.00"),
        quantity: 120,
        imageUrl: "https://picsum.photos/seed/cabai/800/600",
        description: "Panen segar harian dari Magelang.",
      },
      {
        supplierId: supplier1.supplierId,
        varietyId: varieties[1].varietyId,
        warehouseId: wh2.warehouseId,
        productName: "Beras Rojolele 5kg",
        category: "grain",
        status: "ready",
        price: new Prisma.Decimal("120000.00"),
        quantity: 80,
        imageUrl: "https://picsum.photos/seed/beras/800/600",
        description: "Beras premium, wangi dan pulen.",
      },
      {
        supplierId: supplier2.supplierId,
        varietyId: varieties[2].varietyId,
        warehouseId: wh1.warehouseId,
        productName: "Tomat Permata 1kg",
        category: "vegetable",
        status: "ready",
        price: new Prisma.Decimal("18000.00"),
        quantity: 200,
        imageUrl: "https://picsum.photos/seed/tomat/800/600",
        description: "Tomat segar untuk masakan harian.",
      },
      {
        supplierId: supplier2.supplierId,
        varietyId: varieties[5].varietyId,
        warehouseId: wh2.warehouseId,
        productName: "Jagung Manis 1kg",
        category: "grain",
        status: "ready",
        price: new Prisma.Decimal("25000.00"),
        quantity: 150,
        imageUrl: "https://picsum.photos/seed/jagung/800/600",
      },
      {
        supplierId: supplier1.supplierId,
        varietyId: varieties[3].varietyId,
        warehouseId: wh1.warehouseId,
        productName: "Bayam Merah 500g",
        category: "vegetable",
        status: "ready",
        price: new Prisma.Decimal("12000.00"),
        quantity: 220,
        imageUrl: "https://picsum.photos/seed/bayam/800/600",
        description: "Daun segar, kaya zat besi.",
      },
      {
        supplierId: supplier2.supplierId,
        varietyId: varieties[4].varietyId,
        warehouseId: wh2.warehouseId,
        productName: "Kangkung Lombok 500g",
        category: "vegetable",
        status: "ready",
        price: new Prisma.Decimal("10000.00"),
        quantity: 180,
        imageUrl: "https://picsum.photos/seed/kangkung/800/600",
      },
      {
        supplierId: supplier1.supplierId,
        varietyId: varieties[6].varietyId,
        warehouseId: wh1.warehouseId,
        productName: "Bawang Merah Brebes 1kg",
        category: "vegetable",
        status: "ready",
        price: new Prisma.Decimal("42000.00"),
        quantity: 140,
        imageUrl: "https://picsum.photos/seed/bawang/800/600",
      },
      {
        supplierId: supplier2.supplierId,
        varietyId: varieties[7].varietyId,
        warehouseId: wh2.warehouseId,
        productName: "Selada Romaine 500g",
        category: "vegetable",
        status: "ready",
        price: new Prisma.Decimal("15000.00"),
        quantity: 160,
        imageUrl: "https://picsum.photos/seed/selada/800/600",
      },
    ],
  });

  // Campaigns
  const campaigns = await prisma.conservationCampaign.createManyAndReturn({
    data: [
      {
        varietyId: varieties[1].varietyId,
        title: "Selamatkan Padi Rojolele",
        description: "Program pelestarian varietas padi lokal.",
        targetAmount: new Prisma.Decimal("50000000.00"),
        collectedAmount: new Prisma.Decimal("12000000.00"),
        image_url: "https://picsum.photos/seed/rojolele/800/600",
        startDate: new Date("2026-01-01"),
        endDate: new Date("2026-12-31"),
        status: "active",
      },
      {
        varietyId: varieties[0].varietyId,
        title: "Pelestarian Cabai Rawit Hijau",
        description: "Menjaga kualitas dan distribusi bibit.",
        targetAmount: new Prisma.Decimal("20000000.00"),
        collectedAmount: new Prisma.Decimal("5000000.00"),
        image_url: "https://picsum.photos/seed/cabai/800/600",
        startDate: new Date("2026-02-01"),
        endDate: new Date("2026-08-01"),
        status: "active",
      },
    ],
  });

  // Orders + Items + Payments + Reviews (more coverage for sentiment testing)
  const orderSeeds = [
    {
      customer: cust1,
      items: [
        { product: products[0], quantity: 1, price: "38000.00" },
        { product: products[4], quantity: 2, price: "12000.00" },
      ],
      paymentRef: "INV-2026-0001",
      reviewText: [
        "Cabai segar dan pedasnya mantap!",
        "Bayamnya segar, bersih, dan tidak layu.",
      ],
    },
    {
      customer: cust2,
      items: [
        { product: products[1], quantity: 1, price: "120000.00" },
      ],
      paymentRef: "INV-2026-0002",
      reviewText: ["Berasnya wangi, teksturnya pulen dan enak."],
    },
    {
      customer: cust3,
      items: [
        { product: products[2], quantity: 2, price: "18000.00" },
        { product: products[5], quantity: 1, price: "10000.00" },
      ],
      paymentRef: "INV-2026-0003",
      reviewText: [
        "Tomatnya matang merata, rasanya manis-asam.",
        "Kangkungnya masih renyah, tidak lembek.",
      ],
    },
    {
      customer: cust4,
      items: [
        { product: products[6], quantity: 1, price: "42000.00" },
        { product: products[3], quantity: 1, price: "25000.00" },
      ],
      paymentRef: "INV-2026-0004",
      reviewText: [
        "Bawang merahnya bagus dan aromanya kuat.",
        "Jagung manisnya segar, manisnya pas.",
      ],
    },
    {
      customer: cust5,
      items: [
        { product: products[7], quantity: 2, price: "15000.00" },
      ],
      paymentRef: "INV-2026-0005",
      reviewText: ["Seladanya fresh, cocok untuk salad."],
    },
    {
      customer: cust6,
      items: [
        { product: products[0], quantity: 1, price: "38000.00" },
        { product: products[2], quantity: 1, price: "18000.00" },
        { product: products[4], quantity: 1, price: "12000.00" },
      ],
      paymentRef: "INV-2026-0006",
      reviewText: [
        "Cabainya pedasnya nendang, top.",
        "Tomatnya segar tapi ada sedikit penyok.",
        "Bayamnya lumayan, tapi ada daun yang layu.",
      ],
    },
    {
      customer: cust7,
      items: [
        { product: products[1], quantity: 1, price: "120000.00" },
        { product: products[6], quantity: 1, price: "42000.00" },
      ],
      paymentRef: "INV-2026-0007",
      reviewText: [
        "Berasnya oke, packing rapi.",
        "Bawangnya kecil-kecil tapi segar.",
      ],
    },
    {
      customer: cust8,
      items: [
        { product: products[5], quantity: 2, price: "10000.00" },
        { product: products[7], quantity: 1, price: "15000.00" },
      ],
      paymentRef: "INV-2026-0008",
      reviewText: [
        "Kangkungnya datang terlambat tapi masih bisa dipakai.",
        "Selada cukup segar, tapi ukurannya kecil.",
      ],
    },
  ];

  const positiveReviewPool = [
    "Produk sangat segar dan berkualitas.",
    "Rasanya enak, sesuai deskripsi.",
    "Pengiriman cepat, packing rapi.",
    "Harga oke untuk kualitasnya.",
    "Aromanya segar, tidak layu.",
    "Kualitas bagus, akan beli lagi.",
    "Tekstur masih renyah dan segar.",
    "Rasanya manis dan tidak pahit.",
    "Barang datang rapi, kondisi mulus.",
    "Sangat puas, sesuai ekspektasi.",
  ];

  const neutralReviewPool = [
    "Cukup memuaskan untuk kebutuhan harian.",
    "Ukuran sedikit kecil, tapi masih layak.",
    "Barang datang sedikit terlambat tapi masih bagus.",
    "Rasanya standar, tidak istimewa.",
    "Masih oke, tapi bisa lebih baik.",
  ];

  const negativeReviewPool = [
    "Ada sedikit cacat, kurang rapi.",
    "Kualitas kurang sesuai harapan.",
    "Beberapa bagian layu saat sampai.",
    "Pengiriman terlambat dan kondisinya menurun.",
    "Rasanya kurang segar, agak pahit.",
  ];

  const customers = [cust1, cust2, cust3, cust4, cust5, cust6, cust7, cust8];
  const existingReviewCount = orderSeeds.reduce(
    (sum, seed) => sum + seed.items.length,
    0
  );
  const targetReviewCount = 100;
  const extraReviewCount = Math.max(0, targetReviewCount - existingReviewCount);
  const positiveCount = Math.floor(extraReviewCount * 0.8);
  const negativeCount = Math.floor(extraReviewCount * 0.05);
  const neutralCount = extraReviewCount - positiveCount - negativeCount;

  for (let i = 0; i < extraReviewCount; i += 1) {
    const customer = customers[i % customers.length];
    const product = products[i % products.length];
    let commentBase = "";
    let rating = 3;

    if (i < positiveCount) {
      commentBase = positiveReviewPool[i % positiveReviewPool.length];
      rating = 4 + (i % 2);
    } else if (i < positiveCount + negativeCount) {
      commentBase = negativeReviewPool[i % negativeReviewPool.length];
      rating = 1 + (i % 2);
    } else {
      commentBase = neutralReviewPool[i % neutralReviewPool.length];
      rating = 3;
    }

    const comment = `${commentBase} Ref-${String(i + 1).padStart(3, "0")}`;

    orderSeeds.push({
      customer,
      items: [{ product, quantity: 1, price: product.price.toString() }],
      paymentRef: `INV-2026-BULK-${String(i + 1).padStart(4, "0")}`,
      reviewText: [comment],
      reviewRating: rating,
    });
  }

  for (const [orderIndex, seed] of orderSeeds.entries()) {
    const totalItemsPrice = seed.items.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0
    );
    const shippingCost = 8000 + orderIndex * 500;

    const order = await prisma.order.create({
      data: {
        customerId: seed.customer.userId,
        totalPrice: new Prisma.Decimal((totalItemsPrice + shippingCost).toFixed(2)),
        shippingAddress: seed.customer.address ?? seed.customer.city ?? "Jakarta",
        shippingCost: new Prisma.Decimal(shippingCost.toFixed(2)),
        orderStatus: "confirmed",
      },
    });

    await prisma.payment.create({
      data: {
        orderId: order.orderId,
        paymentMethod: "bank_transfer",
        paymentStatus: "paid",
        transactionReference: seed.paymentRef,
        paymentDate: new Date(),
      },
    });

    for (const [itemIndex, item] of seed.items.entries()) {
      const orderItem = await prisma.orderItem.create({
        data: {
          orderId: order.orderId,
          productId: item.product.productId,
          quantity: item.quantity,
          price: new Prisma.Decimal(item.price),
        },
      });

      const comment = seed.reviewText[itemIndex];
      const explicitRating = seed.reviewRating;
      if (comment) {
        await prisma.productReview.create({
          data: {
            orderItemId: orderItem.orderItemId,
            productId: item.product.productId,
            userId: seed.customer.userId,
            rating:
              typeof explicitRating === "number"
                ? explicitRating
                : Math.min(5, Math.max(1, 3 + ((itemIndex + orderIndex) % 3))),
            comment,
          },
        });
      }
    }
  }

  // Donations
  await prisma.donation.createMany({
    data: [
      {
        campaignId: campaigns[0].campaignId,
        userId: cust2.userId,
        amount: new Prisma.Decimal("250000.00"),
        paymentStatus: "paid",
        paymentMethod: "qris",
        paymentDate: new Date(),
        transactionReference: "DON-2026-0001",
      },
      {
        campaignId: campaigns[1].campaignId,
        userId: cust3.userId,
        amount: new Prisma.Decimal("100000.00"),
        paymentStatus: "paid",
        paymentMethod: "bank_transfer",
        paymentDate: new Date(),
        transactionReference: "DON-2026-0002",
      },
    ],
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });