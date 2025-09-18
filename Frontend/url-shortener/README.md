# URL Shortener Application

A modern, responsive React application for shortening URLs with comprehensive analytics and tracking capabilities.

## Features

- **URL Shortening**: Shorten up to 5 URLs simultaneously
- **Custom Short Codes**: Optional custom short codes (3-10 alphanumeric characters)
- **Validity Control**: Set custom expiry times (default: 30 minutes)
- **Click Analytics**: Track clicks with timestamps, sources, and locations
- **Real-time Statistics**: View comprehensive analytics for all shortened URLs
- **Client-side Routing**: Handle redirections through React routing
- **Data Persistence**: Local storage for data persistence across sessions
- **Comprehensive Logging**: Integrated logging middleware with API integration

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **UI Framework**: Material-UI (MUI)
- **Build Tool**: Vite
- **State Management**: React Hooks (useState, useEffect)
- **Styling**: Material-UI components with custom theming
- **Logging**: Custom logging middleware with API integration

## Project Structure

```
src/
├── components/           # React components
│   ├── Header.tsx       # Application header
│   ├── TabNavigation.tsx # Tab navigation
│   ├── UrlShortenerTab.tsx # URL shortening interface
│   ├── UrlForm.tsx      # Individual URL form
│   ├── RecentUrlsTable.tsx # Recent URLs display
│   ├── StatisticsTab.tsx # Statistics overview
│   ├── StatisticsItem.tsx # Individual statistics item
│   └── NotificationSnackbar.tsx # Notification system
├── hooks/               # Custom React hooks
│   ├── useUrlStorage.ts # URL data management
│   └── useNotification.ts # Notification management
├── services/            # External services
│   └── LoggingMiddleware.ts # Logging service
├── utils/               # Utility functions
│   └── urlUtils.ts      # URL-related utilities
├── types/               # TypeScript type definitions
│   └── index.ts         # Shared types
├── App.tsx              # Main application component
└── main.tsx             # Application entry point
```

## Installation & Setup

1. **Navigate to the project directory:**
   ```bash
   cd Frontend/url-shortener
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser and navigate to:**
   ```
   http://localhost:3000
   ```

## Usage

### Shortening URLs

1. Navigate to the "Shorten URLs" tab
2. Enter the original URL (must start with http:// or https://)
3. Optionally set a validity period in minutes (default: 30)
4. Optionally provide a custom short code (3-10 alphanumeric characters)
5. Click "Add URL" to add more forms (up to 5 total)
6. Click "Shorten URLs" to create the shortened links

### Viewing Statistics

1. Navigate to the "Statistics" tab
2. View the overview dashboard with total URLs, clicks, and status
3. Click on any URL item to expand detailed analytics
4. View click details including timestamps, sources, and locations
5. Copy URLs or delete them using the action buttons

### URL Redirection

- Access any shortened URL directly: `http://localhost:3000/{shortCode}`
- The application will automatically redirect to the original URL
- Click tracking is performed automatically on each access
- Expired URLs will show an error message

## Features in Detail

### Logging Middleware

The application includes comprehensive logging that:
- Sends logs to the evaluation API endpoint
- Stores logs locally for debugging
- Tracks user actions and system events
- Provides different log levels (debug, info, warn, error, fatal)

### Data Persistence

- All shortened URLs are stored in localStorage
- Statistics and click data persist across browser sessions
- Data is automatically loaded on application startup

### Validation

- URL format validation (must be valid HTTP/HTTPS URLs)
- Short code validation (alphanumeric, 3-10 characters)
- Validity period validation (positive integers, max 1 year)
- Duplicate short code prevention

### Responsive Design

- Mobile-friendly interface using Material-UI responsive components
- Adaptive layouts for different screen sizes
- Touch-friendly interactions

## API Integration

The logging middleware integrates with the evaluation API:
- **Endpoint**: `http://29.244.56.144/evaluation-service/logs`
- **Method**: POST
- **Authentication**: Protected route (as specified)

## Browser Compatibility

- Modern browsers supporting ES6+ features
- Chrome, Firefox, Safari, Edge (latest versions)
- Requires JavaScript enabled

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Quality

- TypeScript for type safety
- ESLint for code quality
- Consistent code formatting
- Comprehensive error handling

## Security Considerations

- Input validation and sanitization
- XSS prevention through React's built-in protections
- Safe URL handling and validation
- No sensitive data stored in localStorage

## Performance Optimizations

- Component-based architecture for efficient re-rendering
- Lazy loading of statistics data
- Efficient state management with React hooks
- Minimal bundle size with Vite

## Troubleshooting

### Common Issues

1. **URLs not redirecting**: Ensure the application is running on `http://localhost:3000`
2. **Data not persisting**: Check if localStorage is enabled in your browser
3. **API logging errors**: Verify network connectivity to the logging endpoint

### Debug Information

- Check browser console for detailed error messages
- Review localStorage for persisted data
- Monitor network tab for API calls

## License

This project is developed for evaluation purposes as part of the Affordmed assessment.