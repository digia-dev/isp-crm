import { Injectable, Logger } from '@nestjs/common';
import * as Handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';

/**
 * T-070: Handlebars template engine for email bodies.
 * Templates live in: src/providers/mail/templates/*.hbs
 */
@Injectable()
export class MailTemplateService {
  private readonly logger = new Logger(MailTemplateService.name);
  private readonly templateDir = path.join(__dirname, 'templates');
  private cache = new Map<string, HandlebarsTemplateDelegate>();

  /**
   * Render a named template with the given context.
   * @param templateName  filename without extension, e.g. "ticket-created"
   * @param context       variables injected into the template
   */
  render(templateName: string, context: Record<string, unknown>): string {
    if (!this.cache.has(templateName)) {
      const filePath = path.join(this.templateDir, `${templateName}.hbs`);
      if (!fs.existsSync(filePath)) {
        this.logger.warn(`Template not found: ${filePath} — using fallback`);
        return this.fallback(templateName, context);
      }
      const source = fs.readFileSync(filePath, 'utf8');
      this.cache.set(templateName, Handlebars.compile(source));
    }
    return this.cache.get(templateName)!(context);
  }

  /** Simple inline fallback when .hbs file is absent. */
  private fallback(
    templateName: string,
    context: Record<string, unknown>,
  ): string {
    return `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#1890ff">ISP-CRM Notification</h2>
        <p><strong>Event:</strong> ${templateName}</p>
        <pre style="background:#f5f5f5;padding:12px;border-radius:4px">
          ${JSON.stringify(context, null, 2)}
        </pre>
        <hr/>
        <p style="color:#888;font-size:12px">ISP-CRM System — automated message</p>
      </div>`;
  }
}
