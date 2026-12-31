import type { Metadata } from "next";
import Script from "next/script";

const swaggerUiVersion = "5.32.8";

export const metadata: Metadata = {
  title: "API Docs | INSTITUTE",
  description: "Interactive Swagger documentation for the INSTITUTE LMS API.",
};

export default function ApiDocsPage() {
  return (
    <div className="min-h-screen bg-white">
      <link
        rel="stylesheet"
        href={`https://unpkg.com/swagger-ui-dist@${swaggerUiVersion}/swagger-ui.css`}
      />
      <div id="swagger-ui" />
      <Script
        src={`https://unpkg.com/swagger-ui-dist@${swaggerUiVersion}/swagger-ui-bundle.js`}
        strategy="afterInteractive"
      />
      <Script
        id="swagger-ui-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function initSwagger() {
              if (!window.SwaggerUIBundle) {
                window.setTimeout(initSwagger, 50);
                return;
              }
              window.SwaggerUIBundle({
                url: "/api/openapi",
                dom_id: "#swagger-ui",
                deepLinking: true,
                presets: [window.SwaggerUIBundle.presets.apis],
                layout: "BaseLayout"
              });
            })();
          `,
        }}
      />
    </div>
  );
}
