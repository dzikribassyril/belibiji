import swaggerJSDoc from 'swagger-jsdoc';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


const routesPath = join(__dirname, '../routes/*.js').replace(/\\/g, '/');
const controllersPath = join(__dirname, '../controllers/*.js').replace(/\\/g, '/');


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
      {
        url: 'https://undecretive-subcylindric-lashell.ngrok-free.dev'
      },
    ],
    tags: [
      {
        name: 'Midtrans',
        description: 'Endpoints for Notifications',
      },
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
      {
        name:'Conservation Campaigns',
        description:'Endpoints for Conservation Campaigns'
      },
      { 
        name: 'Donations',
        description:'Endpoints for Donations'
      },
      {
        name: 'Orders',
        description:'Endpoints for Orders',
      },
      {
        name: 'Order Items',
        description:'Endpoints for Order Items',
      },
      {
        name: 'Payment',
        description:'Endpoints for Payments',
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
        ConservationCampaignIdParam: {
          in:'path',
          name: 'campaignId',
          required: true,
          schema: {type:'string',format:'uuid'},
        },
        DonationIdParam: {
          in:'path',
          name: 'donationId',
          required: true,
          schema: {type:'string',format:'uuid'},
        },
        OrderIdParam: {
          in:'path',
          name: 'orderId',
          required: true,
          schema: {type:'string',format:'uuid'},
        },
        OrderItemIdParam: {
          in:'path',
          name: 'orderItemId',
          required: true,
          schema: {type:'string',format:'uuid'},
        },
        PaymentIdParam: {
          in:'path',
          name: 'paymentId',
          required: true,
          schema: {type:'string',format:'uuid'},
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
            userId: { type: 'string', format: 'uuid' },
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
            status: {
              type: 'string',
              enum: ['requested', 'communicating', 'ready', 'out_of_stock', 'closed'],
              example: 'requested',
            },
            price: { type: 'number', example: 15000 },
            quantity: { type: 'integer', example: 10 },
            imageUrl: { type: 'string', nullable: true, example: 'https://cdn.example.com/tomat.jpg' },
            description: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        // FIX 1: Added missing closing }, for properties and the object
        User: {
          type: 'object',
          properties: {
            userId: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Dzikri Maulana' },
            email: { type: 'string', format: 'email', example: 'dzikri@example.com' },
            phone: { type: 'string', nullable: true, example: '081234567890' },
            address: { type: 'string', nullable: true, example: 'Jl. Merdeka No. 10' },
            city: { type: 'string', nullable: true, example: 'Bandung' },
            imageUrl: { type: 'string', nullable: true, example: 'https://cdn.example.com/tomat.jpg' },
            province: { type: 'string', nullable: true, example: 'Jawa Barat' },
            role: { type: 'string', enum: ['ADMIN', 'CUSTOMER'], example: 'CUSTOMER' },
            createdAt: { type: 'string', format: 'date-time' },
          }
        },
        ConservationCampaign: {
          type: 'object',
          properties: {
            campaignId: { type: 'string', format: 'uuid' },
            varietyId: { type: 'string', format: 'uuid' },
            title: { type: 'string', example: 'Save the Ancient Rice' },
            description: { type: 'string', nullable: true, example: 'Conservation campaign for rare rice varieties' },
            targetAmount: { type: 'number', example: 5000000 },
            collectedAmount: { type: 'number', example: 2500000 },
            imageUrl: { type: 'string', nullable: true, example: 'https://cdn.example.com/tomat.jpg' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
            status: { type: 'string', enum: ['active', 'completed', 'cancelled'], example: 'active' },
          },
        },
        Donation: {
          type: 'object',
          properties: {
            donationId: { type: 'string', format: 'uuid' },
            campaignId: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            amount: { type: 'number', example: 500000 },
            paymentStatus: { type: 'string', enum: ['pending', 'paid', 'failed','cancelled'], example: 'paid' },
            paymentMethod: { type: 'string', example: 'credit_card' },
            paymentDate: { type: 'string', format: 'date-time', nullable: true },
            transactionReference: { type: 'string', nullable: true, example: 'TXN123456' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Order:{
          type: 'object',
          properties: {
            orderId : {type: 'string', format:'uuid'},
            customerId: {type:'string', format:'uuid'},
            totalPrice: {type:'number',example: 0},
            shippingAddress:{type:'string', example: 'Jl. AMD X No. 58'},
            shippingCost: {type:'string', example: 10000},
            orderStatus: {type: 'string', enum:['pending', 'paid', 'failed','cancelled'], example:'pending'},
            createdAt: { type: 'string', format: 'date-time' },
          }
        },
        OrderItem:{
          type: 'object',
          properties:{
            orderItemId:{type: 'string', format:'uuid'},
            orderId: {type: 'string', format:'uuid'},
            productId: {type: 'string', format:'uuid'},
            quantity: { type: 'integer', example: 1 },
            price: { type: 'number', example: 15000 },
          },
        },
        Payment:{
          type: 'object',
          properties:{
            paymentId:{type: 'string', format:'uuid'},
            orderId:{type: 'string', format:'uuid'},
            paymentStatus: { type: 'string', enum: ['pending', 'paid', 'failed'], example: 'paid' },
            paymentMethod: { type: 'string', example: 'credit_card' },
            transactionReference: { type: 'string', nullable: true, example: 'TXN123456' },
            paymentDate: { type: 'string', format: 'date-time', nullable: true },
          },
        },
        ProductReview:{
          type: 'object',
          properties:{
            reviewId:{type: 'string', format:'uuid'},
            productId:{type: 'string', format:'uuid'},
            userId:{type: 'string', format:'uuid'},
            quantity: { type: 'integer', example: 2 },
            comment: { type: 'string', example: 'its really good icl' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateCampaignRequest: {
          type: 'object',
          required: ['varietyId', 'title', 'targetAmount', 'startDate', 'endDate'],
          properties: {
            varietyId: { type: 'string', format: 'uuid' },
            title: { type: 'string', example: 'Save the Ancient Rice' },
            description: { type: 'string', example: 'Conservation campaign' },
            targetAmount: { type: 'number', example: 5000000 },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
            status: { type: 'string', example: 'active' },
            imageFile: { type: 'string', format: 'binary', description: 'Campaign image (JPEG, PNG, WebP, GIF max 5MB)' },
          },
        },
        UpdateCampaignRequest: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            targetAmount: { type: 'number' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
            status: { type: 'string' },
            collectedAmount: { type: 'number' },
            imageFile: { type: 'string', format: 'binary', description: 'Campaign image (JPEG, PNG, WebP, GIF max 5MB)' },
          },
        },
        UpdateDonationRequest:{
          type:'object',
          properties: {
            amount: { type: 'number' },
            paymentStatus: {
              type: 'string',
              enum: ['pending', 'paid', 'failed','cancelled'],
            },
            paymentMethod: {
              type: 'string',
              enum: ['credit_card', 'debit_card', 'bank_transfer', 'gopay', 'ovo', 'dana', 'qris', 'installment'],
            },
            paymentDate:{type:'string',format:'date-time'},
            transactionReference:{type:'string'},
          },
        },
        CreateDonationRequest: {
          type: 'object',
          required: ['campaignId', 'amount'],
          properties: {
            campaignId: { type: 'string', format: 'uuid', example:'f1165baf-c66d-4edb-9881-463ce962e958' },
            amount: { type: 'number', example: 500000 },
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
            status: {
              type: 'string',
              enum: ['requested', 'communicating', 'ready', 'out_of_stock', 'closed'],
              example: 'requested',
            },
            price: { type: 'number', example: 15000 },
            quantity: { type: 'integer', example: 10 },
            imageUrl: { type: 'string', nullable: true, example: 'https://cdn.example.com/tomat.jpg' },
            description: { type: 'string', nullable: true },
          },
        },
        AdminProductCreateRequest: {
          type: 'object',
          required: ['varietyId', 'warehouseId', 'productName', 'category', 'price', 'quantity'],
          properties: {
            varietyId: { type: 'string', format: 'uuid' },
            supplierId : { type: 'string', format: 'uuid' },
            warehouseId: { type: 'string', format: 'uuid' },
            productName: { type: 'string', example: 'Tomat Segar' },
            category: {
              type: 'string',
              enum: ['vegetable', 'fruit', 'grain', 'herb', 'flower', 'other'],
            },
            price: { type: 'number', example: 15000 },
            quantity: { type: 'integer', example: 10 },
            imageFile: { type: 'string', format: 'binary', description: 'Campaign image (JPEG, PNG, WebP, GIF max 5MB)' },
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
            status: {
              type: 'string',
              enum: ['requested', 'communicating', 'ready', 'out_of_stock', 'closed'],
            },
            price: { type: 'number' },
            quantity: { type: 'integer' },
            imageFile: { type: 'string', format: 'binary', description: 'Campaign image (JPEG, PNG, WebP, GIF max 5MB)' },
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
            imageFile: { type: 'string', format: 'binary', description: 'Campaign image (JPEG, PNG, WebP, GIF max 5MB)' },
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
        CancelDonationResponse: {
          type: 'object',
          required: ['message', 'data'],
          properties: {
            message: {
              type: 'string',
              example: 'Donation cancelled successfully',
              description: 'Status message'
            },
            data: {
              $ref: '#/components/schemas/Donation'
            }
          }
        },
        CancelOrderResponse:{
          type: 'object',
          required: ['message', 'data'],
          properties: {
            message: {
              type: 'string',
              example: 'Order cancelled successfully',
              description: 'Status message'
            },
            data: {
              $ref: '#/components/schemas/Order'
            }
          }
        },
        RetryPaymentTokenResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Got new payment token'
            },
            data: {
              type: 'object',  
              properties: {
                token: {
                  type: 'string',
                  example: 'abc123xyz789'
                },
                redirect_url: {
                  type: 'string',
                  format: 'uri', 
                  example: 'https://app.sandbox.midtrans.com/snap/v2/vtweb/abc123xyz789'
                }
              },
              required: ['token', 'redirect_url'] 
            }
          },
          required: ['message', 'data']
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
        GetAllProductResponse:{
          type:'object',
          properties:{
            data:{
              type: 'array',
              items: {$ref: '#/components/schemas/Product'},
            }
          }
        },
        UserResponse: {
          type: 'object',
          properties: {
            data: { $ref: '#/components/schemas/User' },
          },
        },
        // FIX 2: UserListResponse was incomplete, now properly defined
        UserListResponse: {
          type:'object',
          properties: {
            data: {
              type: 'array',
              items: {$ref:'#/components/schemas/User'},
            } 
          }
        },
        CampaignResponse: {
          type: 'object',
          properties: {
            data: { $ref: '#/components/schemas/ConservationCampaign' },
          },
        },
        CampaignListResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              users: { $ref: '#/components/schemas/User' },
              campaigns: { $ref: '#/components/schemas/ConservationCampaign' },
            },
          },
        },
        DonationResponse: {
          type: 'object',
          properties: {
            data: { $ref: '#/components/schemas/Donation' },
          },
        },
        CreateDonationResponse:{
          type: 'object',
          properties: {
            data: { $ref: '#/components/schemas/Donation' },
            token: {
              type: 'string',
              example: 'abc123xyz789'
            },
            redirect_url: {
              type: 'string',
              format: 'uri', 
              example: 'https://app.sandbox.midtrans.com/snap/v2/vtweb/abc123xyz789'
            },
          },
        },
        DonationListResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Donation' },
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
        // FIX 3: Added missing closing }, for properties and the object
        MessageUserResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'User updated successfully' },
            data: { $ref: '#/components/schemas/User' },
          },
        },
        MessageCampaignResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'campaign created' },
            data: { $ref: '#/components/schemas/ConservationCampaign' },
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
    routesPath,
    controllersPath,
  ],
}


const swaggerSpec = swaggerJSDoc(openapiOptions);

export default swaggerSpec;