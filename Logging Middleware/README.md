# Smart Application Logger

An intelligent logging system designed to seamlessly bridge the gap between your application and remote monitoring services. This solution ensures your logs reach their destination while maintaining local backups for reliability.

## What Makes This Special

- **Dual-Channel Logging**: Simultaneously sends logs to remote APIs and maintains local copies
- **Smart Backup System**: Never lose important logs even when network connectivity fails
- **Developer-Friendly Console**: Beautiful, formatted output that makes debugging a breeze
- **Intelligent Validation**: Automatically checks log parameters before transmission
- **Session Intelligence**: Tracks user sessions across page reloads for better debugging context
- **Flexible Severity Levels**: From debug whispers to fatal screams - capture it all
- **Organized by Purpose**: Categorizes logs by application layer for easier analysis

## API Endpoint

**URL**: `http://20.244.56.144/evaluation-service/logs`  
**Method**: POST  
**Content-Type**: application/json

## Request Format

```json
{
  "stack": "frontend",
  "level": "debug|info|warn|error|fatal",
  "package": "valid_package_name",
  "message": "Log message"
}
```

## Response Format

```json
{
  "logID": "unique-uuid",
  "message": "log created successfully"
}
```

## Valid Package Names

### Frontend Packages
- `api` - API-related operations
- `component` - React components
- `hook` - Custom React hooks
- `page` - Page-level operations
- `state` - State management
- `style` - Styling and theming

### Backend Packages
- `handler` - Request handlers
- `middleware` - Middleware functions
- `database` - Database operations
- `service` - Business logic services

## How to Use This Logger

### Getting Started

```typescript
import applicationLogger from './LoggingMiddleware';

// Simple logging - the foundation of good debugging
await applicationLogger.recordEvent('frontend', 'info', 'component', 'User interface loaded successfully');
await applicationLogger.recordEvent('backend', 'error', 'database', 'Unable to establish connection');
```

### Quick Access Methods

```typescript
// Frontend activity tracking
await applicationLogger.trackComponentActivity('info', 'Navigation menu rendered');
await applicationLogger.trackApiInteraction('error', 'Failed to fetch user data');
await applicationLogger.trackHookBehavior('debug', 'Custom hook initialized with default values');
await applicationLogger.trackPageActivity('info', 'User landed on dashboard');
await applicationLogger.trackStateChanges('warn', 'State synchronization conflict detected');

// Backend operation tracking
await applicationLogger.trackRequestHandling('info', 'Processing user authentication request');
await applicationLogger.trackMiddlewareExecution('debug', 'Security middleware completed validation');
await applicationLogger.trackDatabaseOperations('error', 'Query execution timed out after 30 seconds');
await applicationLogger.trackServiceLogic('info', 'URL shortening operation completed successfully');
```

### Level-based Methods

```typescript
// These default to frontend stack
await loggingService.debug('component', 'Debug message');
await loggingService.info('api', 'Info message');
await loggingService.warn('state', 'Warning message');
await loggingService.error('hook', 'Error message');
await loggingService.fatal('page', 'Fatal error');
```

## Local Storage Management

```typescript
// Get stored logs
const logs = loggingService.getStoredLogs();

// Clear stored logs
loggingService.clearStoredLogs();
```

## Integration with Frontend Applications

### React Integration

```typescript
// In your React component
import loggingService from '../path/to/LoggingMiddleware';

function MyComponent() {
  useEffect(() => {
    loggingService.logComponent('info', 'MyComponent mounted');
    
    return () => {
      loggingService.logComponent('debug', 'MyComponent unmounted');
    };
  }, []);

  const handleClick = async () => {
    try {
      await someApiCall();
      loggingService.logApi('info', 'API call successful');
    } catch (error) {
      loggingService.logApi('error', `API call failed: ${error.message}`);
    }
  };

  return <button onClick={handleClick}>Click me</button>;
}
```

### Error Boundary Integration

```typescript
class ErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    loggingService.logComponent('fatal', `Error boundary caught: ${error.message}`);
  }
}
```

## Integration with Backend Applications

### Express.js Middleware

```typescript
import loggingService from '../path/to/LoggingMiddleware';

// Request logging middleware
app.use((req, res, next) => {
  loggingService.logMiddleware('info', `${req.method} ${req.path}`);
  next();
});

// Error handling middleware
app.use((err, req, res, next) => {
  loggingService.logHandler('error', `Request failed: ${err.message}`);
  res.status(500).json({ error: 'Internal server error' });
});
```

### Database Operations

```typescript
async function createUser(userData) {
  try {
    loggingService.logDatabase('debug', 'Creating new user');
    const user = await User.create(userData);
    loggingService.logDatabase('info', `User created: ${user.id}`);
    return user;
  } catch (error) {
    loggingService.logDatabase('error', `User creation failed: ${error.message}`);
    throw error;
  }
}
```

## Configuration

The logging service can be configured by modifying the constructor parameters:

```typescript
constructor() {
  this.apiEndpoint = 'http://20.244.56.144/evaluation-service/logs';
  this.localStorageKey = 'urlShortenerLogs';
  this.maxLocalLogs = 100; // Maximum logs to store locally
}
```

## Error Handling

The logging service includes built-in error handling:

- **API Failures**: Logs are still stored locally if API is unavailable
- **Validation Errors**: Invalid parameters are logged to console with warnings
- **Storage Errors**: Gracefully handles localStorage quota exceeded errors

## Session Management

Each log entry includes a session ID for tracking user sessions:

- Session IDs are generated automatically
- Stored in sessionStorage for persistence across page reloads
- Cleared when browser session ends

## Best Practices

1. **Use Appropriate Log Levels**:
   - `debug`: Detailed information for debugging
   - `info`: General information about application flow
   - `warn`: Warning messages for potential issues
   - `error`: Error conditions that don't stop execution
   - `fatal`: Critical errors that may stop execution

2. **Choose Correct Packages**:
   - Use package names that accurately represent the source of the log
   - Frontend packages for client-side operations
   - Backend packages for server-side operations

3. **Meaningful Messages**:
   - Include relevant context in log messages
   - Use consistent formatting across your application
   - Include error details when logging exceptions

4. **Performance Considerations**:
   - Logging is asynchronous and won't block your application
   - Failed API calls are handled gracefully
   - Local storage has a size limit (100 logs by default)

## Testing with Postman

Use these test cases to verify the logging API:

### Valid Frontend Log
```json
{
  "stack": "frontend",
  "level": "info",
  "package": "component",
  "message": "Test log from Postman"
}
```

### Valid Backend Log
```json
{
  "stack": "backend",
  "level": "error",
  "package": "handler",
  "message": "Test error log from Postman"
}
```

Expected response:
```json
{
  "logID": "unique-uuid-here",
  "message": "log created successfully"
}
```

## Troubleshooting

### CORS Issues
If you encounter CORS errors in frontend applications, configure a proxy in your build tool (e.g., Vite, Webpack) to route requests through your development server.

### Invalid Package Errors
Ensure you're using valid package names as listed in the "Valid Package Names" section above.

### API Connectivity
Verify that the API endpoint `http://20.244.56.144/evaluation-service/logs` is accessible from your network.