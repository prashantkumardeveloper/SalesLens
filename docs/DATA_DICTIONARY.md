# SalesLens Data Dictionary

This document defines all 16 schema columns used in `src/data/sample_sales_data.csv` and supported by the SalesLens CSV Upload validator.

| Column Header | Data Type | Required | Example | Business Definition |
|---|---|---|---|---|
| `Order ID` | String | Yes | `ORD-2025-1001` | Unique order/transaction identifier. |
| `Order Date` | Date (`YYYY-MM-DD`) | Yes | `2025-03-14` | Calendar date when the order was placed. |
| `Customer ID` | String | Yes | `CUST-1001` | Unique customer account key used for repeat-buyer & cohort metrics. |
| `Customer Name` | String | Yes | `Apex Cloud Systems` | Customer or company name. |
| `Product ID` | String | Yes | `PROD-TEC-01` | Unique product SKU identifier. |
| `Product Name` | String | Yes | `ProBook 15 Enterprise Laptop` | Commercial product title. |
| `Category` | String | Yes | `Technology` | Primary merchandise category (`Technology`, `Furniture`, `Office Supplies`). |
| `Subcategory` | String | Yes | `Laptops & Workstations` | Secondary product line grouping. |
| `Region` | String | Yes | `West` | Geographic sales territory (`West`, `East`, `Central`, `South`). |
| `State` | String | Yes | `California` | State or province of delivery. |
| `City` | String | Yes | `San Francisco` | City of delivery. |
| `Quantity` | Integer (`> 0`) | Yes | `3` | Number of units sold in the line item. |
| `Sales` | Currency (`>= 0`) | Yes | `3480.00` | Net order revenue in USD after discount. |
| `Discount` | Decimal (`0.00–1.00`) | Yes | `0.10` | Promotional discount rate as a decimal (`0.10` = 10%). |
| `Profit` | Currency | Yes | `624.50` | Net profit (or loss if negative) in USD. |
| `Segment` | String | Yes | `Corporate` | Market segment (`Consumer`, `Corporate`, `Home Office`). |
