# EcoOne - Smart City Management Platform

A comprehensive React.js frontend for the EcoOne Smart City Management System built for Raipur Municipal Corporation.

## Features

### 🧾 Citizen Portal
- **Grievance Management**: Register complaints with photo upload and AI verification
- **Complaint Tracking**: Real-time status updates with timeline view
- **Pollution Monitoring**: Live AQI, noise, and water quality data with forecast
- **Revenue Payments**: Online tax payment via Razorpay integration
- **Green Credits**: Earn and redeem eco-friendly action points
- **Solar Feasibility**: AI-powered rooftop solar potential assessment
- **Plantation Tracking**: Geo-tagged tree plantation management
- **User Profile**: Manage personal information and view green score

### 🏛️ Admin Dashboard
- **Dashboard Overview**: Statistics and quick actions
- **Grievance Manager**: View, assign, and manage all complaints
- **Pollution Dashboard**: IoT sensor data and alert management
- **Revenue Dashboard**: Ward-wise collection analytics
- **Plantation Tracker**: Verify and monitor green cover
- **Renewable Insights**: Solar adoption analytics
- **User Management**: Manage citizens and officers
- **System Logs**: Activity tracking and audit

## Tech Stack

- **React 19** - UI library
- **Vite** - Build tool
- **React Router** - Navigation
- **Zustand** - State management
- **Axios** - API client
- **Tailwind CSS** - Styling
- **React Leaflet** - Maps
- **Chart.js / Recharts** - Data visualization
- **React Hook Form** - Form management
- **React i18next** - Internationalization (English, Hindi)
- **jsPDF** - PDF generation

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file:
   ```
   VITE_API_BASE_URL=http://localhost:8000
   VITE_RAZORPAY_KEY_ID=rzp_test_XXXXX
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Build for Production**
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/
│   ├── common/          # Shared components (Loading, AlertToast, etc.)
│   ├── layout/          # Layout components (Navbar, Footer, Layout)
│   └── admin/           # Admin-specific components (Sidebar)
├── pages/
│   ├── citizen/        # Citizen portal pages
│   ├── admin/           # Admin dashboard pages
│   └── auth/            # Authentication pages
├── services/            # API service layer
├── store/               # Zustand stores (auth, alerts)
├── utils/               # Utilities (axios, i18n)
└── App.jsx              # Main app component with routing
```

## API Integration

All API endpoints are defined in `src/services/api.js`. The frontend expects a FastAPI backend with the following endpoints:

- `/api/auth/*` - Authentication
- `/api/grievances/*` - Grievance management
- `/api/sensors/*` - Pollution monitoring
- `/api/payments/*` - Payment processing
- `/api/credits/*` - Green credits
- `/api/plantations/*` - Plantation tracking
- `/api/solar/*` - Solar feasibility
- And more...

## Features in Detail

### Multilingual Support
- English (default)
- Hindi (हिंदी)
- Language switcher in navbar

### Responsive Design
- Mobile-first approach
- Works on all screen sizes
- Modern, clean UI

### Authentication
- JWT-based authentication
- Role-based access control (Citizen, Officer, Admin)
- Protected routes

### Maps Integration
- Leaflet maps for pollution and plantation tracking
- Geo-tagging support
- Location picker with GPS

### Payment Integration
- Razorpay payment gateway
- Receipt generation (PDF)
- Transaction history

## Development Notes

- All API calls are intercepted to add JWT tokens automatically
- Error handling with toast notifications
- Loading states for async operations
- Form validation with React Hook Form
- PDF export for receipts and reports

## License

MIT
