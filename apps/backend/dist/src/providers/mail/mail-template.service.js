"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var MailTemplateService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailTemplateService = void 0;
const common_1 = require("@nestjs/common");
const Handlebars = __importStar(require("handlebars"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let MailTemplateService = MailTemplateService_1 = class MailTemplateService {
    logger = new common_1.Logger(MailTemplateService_1.name);
    templateDir = path.join(__dirname, 'templates');
    cache = new Map();
    render(templateName, context) {
        if (!this.cache.has(templateName)) {
            const filePath = path.join(this.templateDir, `${templateName}.hbs`);
            if (!fs.existsSync(filePath)) {
                this.logger.warn(`Template not found: ${filePath} — using fallback`);
                return this.fallback(templateName, context);
            }
            const source = fs.readFileSync(filePath, 'utf8');
            this.cache.set(templateName, Handlebars.compile(source));
        }
        return this.cache.get(templateName)(context);
    }
    fallback(templateName, context) {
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
};
exports.MailTemplateService = MailTemplateService;
exports.MailTemplateService = MailTemplateService = MailTemplateService_1 = __decorate([
    (0, common_1.Injectable)()
], MailTemplateService);
//# sourceMappingURL=mail-template.service.js.map