# Real Estate Frontend

A modern React frontend for the Real Estate Broker & Builder application with role-based dashboards, dynamic property forms, and multi-language support.

## 🚀 Features

### Authentication & Authorization
- JWT-based authentication with localStorage
- Role-based routing (Broker/Builder)
- Protected routes with automatic redirects
- User profile management

### Broker Features
- **Property Management**: Dynamic property forms with type-specific fields
- **Customer Management**: Lead tracking and follow-up scheduling
- **Deal Management**: Sales tracking with commission calculations
- **Analytics Dashboard**: Charts and statistics
- **CSV Export**: Export data for reporting

### Builder Features
- **Project Management**: Construction project tracking
- **Unit Management**: Add properties/units to projects
- **Customer Management**: Same as broker features
- **Deal Management**: Project unit sales tracking
- **Analytics Dashboard**: Project-specific analytics

### Dynamic Property Forms
- **Plot Properties**: Size, facing, corner/garden, vastu compliance
- **Apartment Properties**: Towers, floors, units, amenities, parking
- **House Properties**: Floors, built-up area, furnishing, parking, garden
- **Common Fields**: Address, price, owner details, photos, hot property flag

### UI/UX Features
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Language Toggle**: English/Hindi support with context API
- **Modern Components**: Clean, professional interface
- **Loading States**: Smooth user experience
- **Toast Notifications**: Real-time feedback
- **Form Validation**: React Hook Form + Yup validation

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite
- **Routing**: React Router v6
- **State Management**: Context API
- **Forms**: React Hook Form + Yup validation
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Forms/
│   │   │   └── PropertyForm.jsx      # Dynamic property form
│   │   └── Layout/
│   │       ├── Layout.jsx            # Main layout wrapper
│   │       └── Navbar.jsx            # Navigation component
│   ├── context/
│   │   ├── AuthContext.jsx           # Authentication state
│   │   └── LanguageContext.jsx       # Language switching
│   ├── pages/
│   │   ├── Auth/
│   │   │   ├── Login.jsx             # Login page
│   │   │   └── Signup.jsx            # Registration page
│   │   ├── Broker/
│   │   │   ├── Dashboard.jsx         # Broker dashboard
│   │   │   ├── Properties.jsx        # Property management
│   │   │   ├── Customers.jsx         # Customer management
│   │   │   ├── Deals.jsx             # Deal tracking
│   │   │   └── Analytics.jsx         # Analytics & charts
│   │   └── Builder/
│   │       ├── Dashboard.jsx         # Builder dashboard
│   │       ├── Projects.jsx          # Project management
│   │       ├── Customers.jsx         # Customer management
│   │       ├── Deals.jsx             # Deal tracking
│   │       └── Analytics.jsx         # Analytics & charts
│   ├── routes/
│   │   └── PrivateRoute.jsx          # Protected route component
│   ├── services/
│   │   └── api.js                    # Axios configuration & API calls
│   ├── App.jsx                       # Main app component
│   ├── main.jsx                      # App entry point
│   └── index.css                     # Global styles
├── index.html                        # HTML template
├── package.json                      # Dependencies
├── tailwind.config.js                # Tailwind configuration
├── vite.config.js                    # Vite configuration
└── README.md                         # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Backend API running on http://localhost:3000

### Installation

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start development server:**
```bash
npm run dev
```

4. **Open your browser:**
```
http://localhost:3001
```

### Build for Production

```bash
npm run build
```

## 🔧 Configuration

### API Configuration
The frontend is configured to proxy API requests to the backend:

```javascript
// vite.config.js
export default defineConfig({
  server: {
    port: 3001,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
```

### Environment Variables
Create a `.env` file in the frontend directory if needed:

```env
VITE_API_URL=http://localhost:3000/api
```

## 🎯 Key Features Explained

### Dynamic Property Forms
The PropertyForm component dynamically shows/hides fields based on property type:

```javascript
// Example: Apartment-specific fields
case 'Apartment':
  return (
    <div>
      <input {...register('towers')} placeholder="Number of towers" />
      <input {...register('floorsPerTower')} placeholder="Floors per tower" />
      <input {...register('totalUnits')} placeholder="Total units" />
      // ... more fields
    </div>
  );
```

### Role-Based Routing
Different dashboards and features based on user role:

```javascript
// Broker routes
/broker/dashboard
/broker/properties
/broker/customers
/broker/deals
/broker/analytics

// Builder routes
/builder/dashboard
/builder/projects
/builder/customers
/builder/deals
/builder/analytics
```

### Language Support
Toggle between English and Hindi:

```javascript
const { t, toggleLanguage, language } = useLanguage();

// Usage
<button onClick={toggleLanguage}>
  {language === 'en' ? 'हिं' : 'EN'}
</button>
<h1>{t('dashboard')}</h1>
```

### Authentication Flow
1. User logs in → JWT token stored in localStorage
2. Token included in all API requests via Axios interceptor
3. Protected routes check authentication status
4. Automatic redirect to login if token expires

## 📱 Responsive Design

The application is fully responsive with:
- Mobile-first design approach
- Collapsible navigation menu
- Responsive grid layouts
- Touch-friendly interface
- Optimized for tablets and mobile devices

## 🎨 UI Components

### Reusable Classes
```css
.btn-primary     /* Primary button styling */
.btn-secondary   /* Secondary button styling */
.input-field     /* Form input styling */
.card           /* Card container styling */
.table-container /* Table wrapper styling */
```

### Color Scheme
- Primary: Blue (#3B82F6)
- Success: Green (#10B981)
- Warning: Yellow (#F59E0B)
- Danger: Red (#EF4444)
- Gray scale for text and backgrounds

## 🔍 Testing

### Demo Accounts
The application includes demo account information on the login page:
- **Broker**: broker@example.com / password123
- **Builder**: builder@example.com / password123

### Testing Features
1. **Authentication**: Test login/signup flows
2. **Property Forms**: Test dynamic field rendering
3. **CRUD Operations**: Test create, read, update, delete
4. **Language Toggle**: Test English/Hindi switching
5. **Responsive Design**: Test on different screen sizes

## 🚀 Deployment

### Build Process
```bash
npm run build
```

### Deployment Options
- **Vercel**: Connect GitHub repo for automatic deployments
- **Netlify**: Drag and drop build folder
- **AWS S3**: Upload build files to S3 bucket
- **Traditional Hosting**: Upload build files to web server

### Environment Configuration
Update API URLs for production:
```javascript
// For production deployment
const API_BASE_URL = 'https://your-api-domain.com/api';
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Check the browser console for errors
- Verify backend API is running
- Ensure all dependencies are installed
- Check network requests in browser dev tools

---

**Happy Coding! 🚀**