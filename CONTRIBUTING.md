# Contributing to ISP-CRM

Thank you for your interest in contributing to ISP-CRM! We welcome contributions from everyone.

## Development Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-org/isp-crm.git
   cd isp-crm
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run local development**:
   ```bash
   npm run dev
   ```

4. **Run with Docker**:
   ```bash
   docker compose up -d
   ```

## Workflow

1. Fork the repo and create your branch from `develop`.
2. If you've added code that should be tested, add tests.
3. Ensure the test suite passes (`npm run test`).
4. Make sure your code lints (`npm run lint`).
5. Issue that pull request!

## Coding Standards

- Follow the rules defined in `docs/rules.md`.
- Use TypeScript for all new code.
- Ensure all components are functional and use hooks.
- Use Ant Design for complex UI components and Tailwind for layout.

## Commit Messages

We use [Conventional Commits](https://www.conventionalcommits.org/):
- `feat: ...` for new features
- `fix: ...` for bug fixes
- `docs: ...` for documentation changes
- `chore: ...` for maintenance tasks
