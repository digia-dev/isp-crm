export declare class MailTemplateService {
    private readonly logger;
    private readonly templateDir;
    private cache;
    render(templateName: string, context: Record<string, unknown>): string;
    private fallback;
}
