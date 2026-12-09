# Product Management System

Spring Boot 3 REST API + Bootstrap 5 / Vanilla JavaScript frontend, persisted in MySQL through Spring Data JPA.

## Architecture (4 layers)

| Layer | Package / file | Responsibility |
|---|---|---|
| 1. Presentation | `controller/ProductController` | REST endpoints, HTTP status codes |
| 2. Business logic | `service/ProductService`, `ProductServiceImpl` | Validation, low-stock flag, top-N paging |
| 3. Persistence | `entity/Product`, `repository/ProductRepository` | JPA entity, derived/custom queries |
| 4. Database | MySQL table `Products` (`database/schema.sql`) | Storage |

Supporting: `dto/ProductDTO`, `exception/*` (JSON errors with 400 / 404), frontend in `src/main/resources/static/` (`index.html`, `css/style.css`, `js/app.js`).

## Run it

Prerequisites: JDK 17+, Maven 3.9+, MySQL 8 running locally.

1. Edit credentials in `src/main/resources/application.properties`, or set environment variables
   `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`. The database `product_db` is created automatically.
2. Start: `mvn spring-boot:run`
3. Open http://localhost:8080
4. (Optional) load sample rows: run `database/schema.sql` in MySQL after the first start.
5. Run tests (uses in-memory H2, no MySQL needed): `mvn test`

## Database schema

```sql
CREATE TABLE Products (
  ProductID   INT AUTO_INCREMENT PRIMARY KEY,
  ProductName VARCHAR(100)  NOT NULL,
  Category    VARCHAR(50)   NOT NULL,
  Price       DECIMAL(10,2) NOT NULL,
  Quantity    INT           NOT NULL
);
```

## REST API

Base path: `/api/v1/products`

| Operation | Method | Path | Input | Output | Status |
|---|---|---|---|---|---|
| ProductAdd | POST | `/api/v1/products` | Body: ProductDTO | ProductDTO | 201 |
| ProductDisplay | GET | `/api/v1/products` | - | List&lt;ProductDTO&gt; | 200 |
| ProductGetById | GET | `/api/v1/products/{productId}` | Path | ProductDTO | 200 |
| ProductUpdate | PUT | `/api/v1/products/{productId}` | Path + Body | ProductDTO | 200 |
| ProductDelete | DELETE | `/api/v1/products/{productId}` | Path | none | 204 |
| Rep: Price | GET | `/api/v1/products/reports/price?minPrice=` | Query | List&lt;ProductDTO&gt; | 200 |
| Rep: Category | GET | `/api/v1/products/reports/category?category=` | Query | List&lt;ProductDTO&gt; | 200 |
| Rep: TopStock | GET | `/api/v1/products/reports/top-stock?limit=` | Query | List&lt;ProductDTO&gt; | 200 |
| Extra: Low stock | GET | `/api/v1/products/reports/low-stock?threshold=` | Query (optional) | List&lt;ProductDTO&gt; | 200 |

Errors: `400` (validation / bad input) and `404` (unknown id) return JSON:
`{"timestamp": "...", "status": 400, "error": "Bad Request", "message": "Price must be greater than 0.00", "fieldErrors": {...}}`

### ProductDTO

```json
{ "productId": 1, "productName": "Wireless Mouse", "category": "Electronics",
  "price": 799.00, "quantity": 45, "lowStock": false }
```
`productId` and `lowStock` are output-only. `lowStock` is true when `quantity < app.low-stock-threshold` (default 10).

### Validation rules

- Product name: not blank, max 100 characters
- Category: not blank, max 50 characters
- Price: greater than 0.00
- Quantity: 0 or more
- `limit` (top-stock): 1 to 100

Enforced three times: browser form, Bean Validation on the DTO/entity, and the service layer.

### Sample requests

```bash
curl -X POST localhost:8080/api/v1/products -H "Content-Type: application/json" \
  -d '{"productName":"Desk Lamp","category":"Furniture","price":899,"quantity":3}'
curl localhost:8080/api/v1/products
curl "localhost:8080/api/v1/products/reports/price?minPrice=500"
curl "localhost:8080/api/v1/products/reports/category?category=furniture"
curl "localhost:8080/api/v1/products/reports/top-stock?limit=3"
curl -X DELETE localhost:8080/api/v1/products/1 -i
```

## Evaluation checklist / screenshots to capture

1. Product table with low-stock badges and summary cards
2. Add product modal, including a validation error
3. Edit product, then delete confirmation dialog
4. Each report: min price, category, top stock, low stock
5. Postman/curl showing 201, 200, 204, 400, 404
6. MySQL: `SELECT * FROM Products;`
7. `mvn test` output

## Git workflow

```bash
git init
git add .
git commit -m "feat: project skeleton, entity and repository"
```
Suggested commit sequence: skeleton → entity/repository → service/validation → controller → frontend → tests/docs.


# product-management-system
Product Management System using Spring Boot and MySQL

#Deployed Link : 
[product-management-system-production-399c81f5.up.railway.app](https://product-management-system-production-399c81f5.up.railway.app/)



# product-management-system output
<img width="908" height="491" alt="Screenshot 2026-11-30 214026" src="https://github.com/user-attachments/assets/4304e4ea-5e5f-45e8-94c2-80e8cbb5a0d5" />

<img width="1535" height="773" alt="Screenshot 2026-12-09 114123" src="https://github.com/user-attachments/assets/7b7fe548-1450-47f4-a8a5-578442465b79" />
<img width="1535" height="772" alt="Screenshot 2026-12-09 114023" src="https://github.com/user-attachments/assets/5955a3d9-a6b6-4817-b4d0-7847331b4296" />
<img width="1533" height="773" alt="Screenshot 2026-12-09 113903" src="https://github.com/user-attachments/assets/0c0e5ca4-1dbd-469f-b1ba-8d26a4fe8711" />

