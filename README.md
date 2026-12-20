# CoreFlow ERP — Business Operations & Resource Management Suite

A clean, readable, multi-module **Enterprise Resource Planning (ERP)** web application designed for high usability and instant deployment on **GitHub Pages**, paired with a normalized **MySQL relational schema** (`/backend/schema.sql`).

## Core Modules
- **Executive Dashboard:** Real-time KPIs (Collected Revenue, Active Orders, Low-Stock Alerts, Monthly Payroll) with one-click restocking.
- **Inventory & Warehouse:** SKU tracking, category filtering, automatic stock status badges, and instant stock adjustments.
- **Sales & Order Management:** Create customer orders with automatic stock validation/deduction, live status updates, and CSV export.
- **HR & Team Directory:** Department filtering, employee onboarding, and payroll aggregation.
- **Finance & Invoices:** Automatically generates linked invoices for every new order with one-click payment settlement.

## Publish Live on GitHub Pages (Free)
1. Create a public GitHub repository named **`coreflow-erp`**.
2. Upload `index.html`, `assets/`, `backend/`, and `README.md` to the `main` branch.
3. Go to **Settings → Pages**, set **Source** to **Deploy from a branch** (`main` / `/ (root)`), and save.
4. Your live ERP app will be available at **`https://shaptak2001.github.io/coreflow-erp`**.
