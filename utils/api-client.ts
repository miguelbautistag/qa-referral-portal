import { request, APIRequestContext } from '@playwright/test';

export class ApiClient {
  private context: APIRequestContext | null = null;
  private token: string | null = null;

  constructor(private readonly baseURL: string) {}

  /**
   * Generates or returns an existing reusable, token-authenticated API request context.
   * Leverages internal state memoization to prevent redundant auth handshakes across tests.
   */
  async getAuthenticatedContext(username?: string, password?: string): Promise<APIRequestContext> {
    // Return the cached request context if session state has already been established
    if (this.context && this.token) {
      return this.context;
    }

    // Resolve credentials by prioritizing runtime parameters, falling back to process environments
    const finalUser = username || process.env.API_USERNAME || 'admin';
    const finalPass = password || process.env.API_PASSWORD || 'Pacific123!';

    // 1. Establish an isolated short-lived handshake context to retrieve the JWT token safely
    const authContext = await request.newContext({ baseURL: this.baseURL });
    const response = await authContext.post('/api/auth/login', {
      data: { username: finalUser, password: finalPass }
    });

    if (!response.ok()) {
      throw new Error(`API Authorization layer failed with downstream status code: ${response.status()}`);
    }

    const body = await response.json();
    this.token = body.token;
    
    // Explicitly tear down the temporary allocation container
    await authContext.dispose();

    // 2. Instantiate the long-lived, unified context with token structures securely baked into the headers
    this.context = await request.newContext({
      baseURL: this.baseURL,
      extraHTTPHeaders: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });

    return this.context;
  }

  /**
   * Clean up open stream properties and wipe in-memory state variables
   */
  async dispose(): Promise<void> {
    if (this.context) {
      await this.context.dispose();
      this.context = null;
      this.token = null;
    }
  }
}
