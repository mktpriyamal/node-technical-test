import { Express } from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { config } from '../config/environment';
import { swaggerOptions } from '../config/openapi';

/**
 * Documentation middleware for setting up Swagger UI and OpenAPI specification endpoints
 */
export class DocumentationMiddleware {
  private spec: object | null = null;

  /**
   * Generate OpenAPI specification from JSDoc comments and configuration
   */
  private generateSpec(): object {
    if (!this.spec) {
      try {
        this.spec = swaggerJsdoc(swaggerOptions);
        console.log('✓ OpenAPI specification generated successfully');
      } catch (error) {
        console.error('Failed to generate OpenAPI specification:', error);
        // Fallback to basic specification
        this.spec = {
          openapi: '3.0.0',
          info: {
            title: config.documentation.title,
            version: config.documentation.version,
            description: config.documentation.description,
          },
          servers: [
            {
              url: `http://localhost:${config.server.port}`,
              description: 'Development server',
            },
          ],
          paths: {},
        };
      }
    }
    return this.spec;
  }

  /**
   * Set up Swagger UI and documentation endpoints
   */
  public setupSwaggerDocs(app: Express): void {
    if (!config.documentation.enabled) {
      console.log('API documentation is disabled');
      return;
    }

    try {
      const spec = this.generateSpec();

      // Swagger UI options
      const swaggerUiOptions = {
        explorer: true,
        swaggerOptions: {
          persistAuthorization: true,
          displayRequestDuration: true,
          tryItOutEnabled: true,
        },
        customCss: `
          .swagger-ui .topbar { display: none; }
          .swagger-ui .info { margin: 20px 0; }
        `,
        customSiteTitle: config.documentation.title,
      };

      // Serve OpenAPI specification as JSON
      app.get(`${config.documentation.path}.json`, (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.json(spec);
      });

      // Serve Swagger UI
      app.use(
        config.documentation.path,
        swaggerUi.serve,
        swaggerUi.setup(spec, swaggerUiOptions)
      );

      console.log(`✓ API documentation available at: http://localhost:${config.server.port}${config.documentation.path}`);
      console.log(`✓ OpenAPI specification available at: http://localhost:${config.server.port}${config.documentation.path}.json`);
    } catch (error) {
      console.error('Failed to setup API documentation:', error);
    }
  }

  /**
   * Get documentation status for health checks
   */
  public getDocumentationStatus(): { enabled: boolean; endpoint?: string; specEndpoint?: string } {
    if (!config.documentation.enabled) {
      return { enabled: false };
    }

    return {
      enabled: true,
      endpoint: `http://localhost:${config.server.port}${config.documentation.path}`,
      specEndpoint: `http://localhost:${config.server.port}${config.documentation.path}.json`,
    };
  }
}

// Export singleton instance
export const documentationMiddleware = new DocumentationMiddleware();