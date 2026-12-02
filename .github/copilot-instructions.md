# SkillForge Workspace Instructions

- Product branding is SkillForge; tagline: Play Smart. Think Fast. Dominate.
- Keep frontend React/Vite/TypeScript code in `frontend/` and backend Express/Mongoose/TypeScript code in `backend/`.
- MongoDB database name is `skillforge_db`; never commit `.env` or secrets.
- Never expose correct answers or explanations before submission. The server is authoritative for scores, XP, and achievements.
- Preserve authenticated ownership checks and HTTP-only cookie sessions for player data.
- Validate changes with `npm run lint`, `npm test`, and `npm run build` from the project root.
