import swaggerJSDoc from 'swagger-jsdoc';

const openapiOptions = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'BeliBIji API',
      version: '1.0.0',
      description: 'API documentation for BeliBiji API',
    },
    servers: [
      {
        url: 'http://localhost:5000',
      },
    ],
    tags: [
      {
        name: 'Auth',
        description: 'Endpoints for authentication',
      },
      {
        name: 'Users',
        description: 'Endpoints for user profile management',
      },
      {
        name: 'Suppliers',
        description: 'Endpoints for supplier management',
      },
      {
        name: 'Seed Varieties',
        description: 'Endpoints for seed variety management',
      },
      {
        name: 'Warehouses',
        description: 'Endpoints for warehouse management',
      },
      {
        name: 'Products',
        description: 'Endpoints for product management',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      parameters: {
        SupplierIdParam: {
          in: 'path',
          name: 'supplierId',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
        VarietyIdParam: {
          in: 'path',
          name: 'varietyId',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
        WarehouseIdParam: {
          in: 'path',
          name: 'warehouseId',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
        ProductIdParam: {
          in: 'path',
          name: 'productId',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      },
      schemas: {
        ApiMessage: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'success' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Invalid request' },
          },
        },
        Supplier: {
          type: 'object',
          properties: {
            supplierId: { type: 'string', format: 'uuid' },
            farmName: { type: 'string', example: 'Kebun Makmur' },
            farmLocation: { type: 'string', example: 'Bandung' },
            verificationStatus: { type: 'string', enum: ['pending', 'verified', 'rejected'] },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        SeedVariety: {
          type: 'object',
          properties: {
            varietyId: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Tomat Ceri' },
            plantType: { type: 'string', example: 'vegetable' },
            originRegion: { type: 'string', nullable: true, example: 'Jawa Barat' },
            conservationStatus: { type: 'string', nullable: true, example: 'stable' },
            description: { type: 'string', nullable: true, example: 'Varietas unggul untuk dataran tinggi.' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Warehouse: {
          type: 'object',
          properties: {
            warehouseId: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Gudang Bandung' },
            location: { type: 'string', example: 'Bandung' },
          },
        },
        Product: {
          type: 'object',
          properties: {
            productId: { type: 'string', format: 'uuid' },
            supplierId: { type: 'string', format: 'uuid' },
            varietyId: { type: 'string', format: 'uuid' },
            warehouseId: { type: 'string', format: 'uuid' },
            productName: { type: 'string', example: 'Tomat Segar' },
            category: {
              type: 'string',
              enum: ['vegetable', 'fruit', 'grain', 'herb', 'flower', 'other'],
            },
            price: { type: 'number', example: 15000 },
            quantity: { type: 'integer', example: 10 },
            imageUrl: { type: 'string', nullable: true, example: 'https://cdn.example.com/tomat.jpg' },
            description: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        User: {
          type: 'object',
          properties: {
            userId: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Dzikri Maulana' },
            email: { type: 'string', format: 'email', example: 'dzikri@example.com' },
            phone: { type: 'string', nullable: true, example: '081234567890' },
            address: { type: 'string', nullable: true, example: 'Jl. Merdeka No. 10' },
            city: { type: 'string', nullable: true, example: 'Bandung' },
            province: { type: 'string', nullable: true, example: 'Jawa Barat' },
            role: { type: 'string', enum: ['ADMIN', 'CUSTOMER'], example: 'CUSTOMER' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        SupplierApplyRequest: {
          type: 'object',
          required: ['farmName', 'farmLocation'],
          properties: {
            farmName: { type: 'string', example: 'Kebun Makmur' },
            farmLocation: { type: 'string', example: 'Bandung' },
          },
        },
        SupplierReviewRequest: {
          type: 'object',
          required: ['verificationStatus'],
          properties: {
            verificationStatus: {
              type: 'string',
              enum: ['verified', 'rejected'],
              example: 'verified',
            },
          },
        },
        ProductCreateRequest: {
          type: 'object',
          required: ['varietyId', 'warehouseId', 'productName', 'category', 'price', 'quantity'],
          properties: {
            varietyId: { type: 'string', format: 'uuid' },
            warehouseId: { type: 'string', format: 'uuid' },
            productName: { type: 'string', example: 'Tomat Segar' },
            category: {
              type: 'string',
              enum: ['vegetable', 'fruit', 'grain', 'herb', 'flower', 'other'],
            },
            price: { type: 'number', example: 15000 },
            quantity: { type: 'integer', example: 10 },
            imageUrl: { type: 'string', nullable: true, example: 'https://cdn.example.com/tomat.jpg' },
            description: { type: 'string', nullable: true },
          },
        },
        ProductUpdateRequest: {
          type: 'object',
          properties: {
            varietyId: { type: 'string', format: 'uuid' },
            warehouseId: { type: 'string', format: 'uuid' },
            productName: { type: 'string' },
            category: {
              type: 'string',
              enum: ['vegetable', 'fruit', 'grain', 'herb', 'flower', 'other'],
            },
            price: { type: 'number' },
            quantity: { type: 'integer' },
            imageUrl: { type: 'string', nullable: true, format: 'uri' },
            description: { type: 'string', nullable: true },
          },
        },
        ProductImageUpdateRequest: {
          type: 'object',
          required: ['imageUrl'],
          properties: {
            imageUrl: {
              type: 'string',
              format: 'uri',
              example: 'https://cdn.example.com/product.jpg',
            },
          },
        },
        UserUpdateRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Dzikri Maulana' },
            email: { type: 'string', format: 'email', example: 'dzikri@example.com' },
            phone: { type: 'string', nullable: true, example: '081234567890' },
            address: { type: 'string', nullable: true, example: 'Jl. Merdeka No. 10' },
            city: { type: 'string', nullable: true, example: 'Bandung' },
            province: { type: 'string', nullable: true, example: 'Jawa Barat' },
          },
        },
        SeedVarietyCreateRequest: {
          type: 'object',
          required: ['name', 'plantType'],
          properties: {
            name: { type: 'string', example: 'Padi Pandan Wangi' },
            plantType: { type: 'string', example: 'grain' },
            originRegion: { type: 'string', example: 'Cianjur' },
            conservationStatus: { type: 'string', example: 'stable' },
            description: { type: 'string', example: 'Varietas padi lokal aromatik.' },
          },
        },
        SeedVarietyUpdateRequest: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            plantType: { type: 'string' },
            originRegion: { type: 'string' },
            conservationStatus: { type: 'string' },
            description: { type: 'string' },
          },
        },
        WarehouseCreateRequest: {
          type: 'object',
          required: ['name', 'location'],
          properties: {
            name: { type: 'string', example: 'Gudang Utama' },
            location: { type: 'string', example: 'Bandung' },
          },
        },
        WarehouseUpdateRequest: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            location: { type: 'string' },
          },
        },
        SupplierResponse: {
          type: 'object',
          properties: {
            data: { $ref: '#/components/schemas/Supplier' },
          },
        },
        SupplierListResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Supplier' },
            },
          },
        },
        SeedVarietyResponse: {
          type: 'object',
          properties: {
            data: { $ref: '#/components/schemas/SeedVariety' },
          },
        },
        SeedVarietyListResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/SeedVariety' },
            },
          },
        },
        WarehouseResponse: {
          type: 'object',
          properties: {
            data: { $ref: '#/components/schemas/Warehouse' },
          },
        },
        WarehouseListResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Warehouse' },
            },
          },
        },
        ProductResponse: {
          type: 'object',
          properties: {
            data: { $ref: '#/components/schemas/Product' },
          },
        },
        ProductListResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Product' },
            },
          },
        },
        UserResponse: {
          type: 'object',
          properties: {
            data: { $ref: '#/components/schemas/User' },
          },
        },
        UserListResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/User' },
            },
          },
        },
        MessageSupplierResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'supplier application created' },
            data: { $ref: '#/components/schemas/Supplier' },
          },
        },
        MessageSeedVarietyResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'seed variety created' },
            data: { $ref: '#/components/schemas/SeedVariety' },
          },
        },
        MessageWarehouseResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'warehouse created' },
            data: { $ref: '#/components/schemas/Warehouse' },
          },
        },
        MessageProductResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'supply product created' },
            data: { $ref: '#/components/schemas/Product' },
          },
        },
        MessageUserResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'User updated successfully' },
            data: { $ref: '#/components/schemas/User' },
          },
        },
      },
      responses: {
        BadRequest: {
          description: 'Bad Request',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        Unauthorized: {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        Forbidden: {
          description: 'Forbidden',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        NotFound: {
          description: 'Not Found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        InternalServerError: {
          description: 'Internal Server Error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
      },
    },
  },
  apis: [
    './src/routes/*.js',
    './src/controllers/*.js',
  ],
};

const swaggerSpec = swaggerJSDoc(openapiOptions);

export default swaggerSpec;