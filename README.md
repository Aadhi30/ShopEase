# ShopEase — Java full-stack e-commerce portfolio

An ongoing personal project using Java 25, Spring Boot 4.0.8, Spring Security, JWT, Spring Data JPA, MySQL and vanilla HTML/CSS/JavaScript.

## Portfolio demo
Netlify serves `frontend/Ecommerce-website` using the root `netlify.toml`. Hosted pages use browser-local sample data, not the Java API. Use the demo customer/admin buttons; no real credentials are needed. Browse/filter products, manage cart, simulate checkout and view order details, or preview admin product CRUD. Reset demo clears browser demo data. Contact submission is disabled in demo mode. No real orders or payments occur.

## Local full-stack setup (Windows)
1. Install JDK 25 and MySQL. Back up your existing database before making changes.
2. Run `database/ShopEase.sql` in MySQL Workbench. Hibernate creates missing tables on startup; this script does not delete existing data or seed products.
3. Import `backend/shopease-backend` as an existing Maven project in Eclipse. Set environment variables in Run Configurations > Environment: `DB_USERNAME`, `DB_PASSWORD`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET` (valid Base64 key of at least 32 random bytes). Never commit real values. Existing admin passwords are not reset by initialization.
4. Run `ShopeaseBackendApplication` or `mvnw.cmd spring-boot:run` from the backend directory with the same environment variables. API runs on port 8080.
5. Serve `frontend/Ecommerce-website` via VS Code Live Server on localhost or 127.0.0.1 port 5500/5501. Local mode uses the real backend. Use admin product management to populate a fresh database.
6. Test customer registration/login, product browsing, cart quantity/removal, checkout, order summary, admin product CRUD and contact submission. Check unauthorized requests and order ownership before exposing any backend publicly.

## Publishing
Create an empty GitHub repository, then from the ShopEase root run:
```
git init
git add .
git status
git commit -m "Prepare ShopEase portfolio demo"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ShopEase.git
git push -u origin main
```
If using an existing repository, preserve its history and inspect its remote before pushing. Rotate any credentials previously committed. Connect the repository to Netlify; publish directory is configured in netlify.toml, no build command required. Alternatively drag the frontend/Ecommerce-website folder into Netlify's manual deploy area.

## Scope and verification
Existing backend architecture retained. Payments, delivery tracking, multi-vendor support and production backend hosting are outside this release. Demo API is not real authentication. Java build and MySQL integration require local verification; this package is not a production security audit.
