# Real Estate Broker & Builder MVP API

A comprehensive backend API for real estate brokers and builders to manage properties, projects, customers, and deals with role-based access control.

## 🚀 Features

### Authentication & Authorization
- JWT-based authentication with bcrypt password hashing
- Role-based access control (Broker/Builder)
- User profile management
- Multi-language support (English/Hindi)

### Broker Features
- **Property Management**: CRUD operations with dynamic property types (Plot/Apartment/House)
- **Customer Management**: Lead tracking, follow-up scheduling, notes
- **Deal Management**: Track sales, rentals, commissions
- **Advanced Search**: Filter properties and customers
- **CSV Export**: Export data for reporting

### Builder Features
- **Project Management**: CRUD operations for construction projects
- **Unit Management**: Add properties/units to projects
- **Customer Management**: Same as broker features
- **Deal Management**: Track project unit sales
- **CSV Export**: Export projects and deals data

### Dynamic Property Types
- **Plot**: Size, facing, corner/garden, vastu compliance
- **Apartment**: Towers, floors, units, amenities, parking
- **House**: Floors, built-up area, furnishing, parking, garden

## 🛠️ Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT + bcrypt
- **Validation**: express-validator
- **File Processing**: multer
- **CSV Export**: json2csv

## 📁 Project Structure

```
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   └── auth.js              # Authentication & authorization
├── models/
│   ├── User.js              # User schema
│   ├── Property.js          # Property schema (dynamic fields)
│   ├── Project.js           # Project schema (builders)
│   ├── Customer.js          # Customer/lead schema
│   └── Deal.js              # Deal/transaction schema
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── properties.js        # Property CRUD (brokers)
│   ├── projects.js          # Project CRUD (builders)
│   ├── customers.js         # Customer CRUD
│   ├── deals.js             # Deal CRUD
│   └── export.js            # CSV export endpoints
├── server.js                # Main server file
├── package.json             # Dependencies
├── .env.example             # Environment variables template
└── README.md                # This file
```

## 🚀 Quick Start

### 1. Clone & Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd real-estate-api

# Install dependencies
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=5000
MONGODB_URI=mongodb+srv://Lakshya:Lucky@123@cluster0.zilorhi.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_complex
NODE_ENV=development
```

### 3. MongoDB Atlas Setup

1. **Create MongoDB Atlas Account**: Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. **Create a Cluster**: Choose the free tier
3. **Create Database User**: 
   - Username: `Lakshya`
   - Password: `Lucky@123`
4. **Whitelist IP Address**: Add `0.0.0.0/0` for development (restrict in production)
5. **Get Connection String**: Use the provided connection string in your `.env` file

### 4. Start the Server

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

### 5. Test the API

Visit `http://localhost:5000/api/health` to verify the server is running.

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "Broker",
  "language": "English"
}
```

#### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /auth/me
Authorization: Bearer <jwt_token>
```

### Property Endpoints (Broker Only)

#### Create Property
```http
POST /properties
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "type": "Apartment",
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  },
  "listingType": "Sell",
  "price": 5000000,
  "ownerDetails": {
    "name": "Property Owner",
    "contact": "9876543210"
  },
  "towers": 2,
  "floorsPerTower": 10,
  "totalUnits": 40,
  "amenities": ["Swimming Pool", "Gym", "Parking"],
  "isHotProperty": true
}
```

#### Get All Properties
```http
GET /properties?page=1&limit=10&type=Apartment&city=Mumbai
Authorization: Bearer <jwt_token>
```

### Project Endpoints (Builder Only)

#### Create Project
```http
POST /projects
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Green Valley Residency",
  "location": {
    "street": "Plot No. 123, Sector 5",
    "city": "Pune",
    "state": "Maharashtra",
    "pincode": "411001"
  },
  "totalPlotCount": 50,
  "status": "Under Construction",
  "amenities": ["Club House", "Swimming Pool", "Garden"]
}
```

#### Add Unit to Project
```http
POST /projects/:projectId/units
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "type": "Plot",
  "listingType": "Sell",
  "price": 2500000,
  "ownerDetails": {
    "name": "Builder Name",
    "contact": "9876543210"
  },
  "size": "1200 sq ft",
  "facing": "North",
  "isCorner": true
}
```

### Customer Endpoints

#### Create Customer
```http
POST /customers
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "contact": {
    "phone": "9876543210",
    "email": "jane@example.com"
  },
  "budget": {
    "min": 2000000,
    "max": 5000000
  },
  "propertyInterest": ["Apartment", "House"],
  "followUpDate": "2024-02-15",
  "requirements": "2-3 BHK apartment with parking"
}
```

### Deal Endpoints

#### Create Deal
```http
POST /deals
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "customer": "customer_id_here",
  "property": "property_id_here",
  "dealType": "Property Sale",
  "dealValue": 4500000,
  "commission": {
    "percentage": 2,
    "amount": 90000
  }
}
```

### Export Endpoints

#### Export Properties to CSV
```http
GET /export/properties
Authorization: Bearer <jwt_token>
```

#### Export Customers to CSV
```http
GET /export/customers
Authorization: Bearer <jwt_token>
```

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```http
Authorization: Bearer <your_jwt_token>
```

Get the token from the login response and include it in subsequent requests.

## 🎯 Role-Based Access

- **Broker**: Can manage properties, customers, and deals
- **Builder**: Can manage projects, units, customers, and deals
- **Both**: Can export data and manage their own customers/deals

## 📊 Dynamic Property Form Logic

The API supports three property types with specific fields:

### Plot Properties
- `size`: Plot size (e.g., "1200 sq ft")
- `facing`: Direction (North, South, East, West)
- `isCorner`: Boolean for corner plot
- `hasGarden`: Boolean for garden availability
- `vastuCompliant`: Boolean for vastu compliance

### Apartment Properties
- `towers`: Number of towers
- `floorsPerTower`: Floors in each tower
- `totalUnits`: Total apartment units
- `amenities`: Array of amenities
- `parkingSpaces`: Number of parking spaces

### House Properties
- `floors`: Number of floors
- `builtUpArea`: Built-up area (e.g., "1800 sq ft")
- `furnishingStatus`: Furnished/Semi-Furnished/Unfurnished
- `hasParking`: Boolean for parking availability
- `hasGarden`: Boolean for garden availability

## 🔍 Search & Filtering

### Advanced Property Search
```http
GET /properties/search/advanced?keyword=mumbai&type=Apartment&minPrice=2000000&maxPrice=5000000
```

### Customer Search
```http
GET /customers/search/advanced?status=Interested&minBudget=3000000
```

## 📈 Dashboard Statistics

Get comprehensive statistics for deals:

```http
GET /deals/stats/dashboard
Authorization: Bearer <jwt_token>
```

Returns:
- Total deals and values
- Monthly statistics
- Deal type breakdown
- Commission totals

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_very_secure_jwt_secret_key
```

### MongoDB Atlas Production Setup

1. **Restrict IP Access**: Remove `0.0.0.0/0` and add your server's IP
2. **Use Strong Credentials**: Change default username/password
3. **Enable Monitoring**: Set up Atlas monitoring and alerts
4. **Backup Strategy**: Configure automated backups

## 🧪 Testing

The API includes comprehensive error handling and validation. Test all endpoints using the provided examples.

### Common Response Formats

#### Success Response
```json
{
  "message": "Operation successful",
  "data": { ... }
}
```

#### Error Response
```json
{
  "message": "Error description",
  "errors": [ ... ]
}
```

#### Pagination Response
```json
{
  "data": [ ... ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation above
- Verify your MongoDB connection string
- Ensure all environment variables are set correctly

---

**Happy Coding! 🚀**