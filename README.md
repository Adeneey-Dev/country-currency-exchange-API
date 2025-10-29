✅ Country Currency Exchange API
A Full Node.js Backend — Country & Currency Data + Exchange Rates + Caching + Summary Image

This project is a backend API that fetches and stores global country data including currency information and estimated GDP based on real-time exchange rates. It includes data filtering, sorting, caching, database persistence, and generates a summary image of top economies.

🚀 Features
| Feature | Status |
| ------------------------------------------------ | :----: |
| Fetch global countries and currency data | ✅ |
| Fetch latest exchange rates from external API | ✅ |
| Estimate GDP using population × exchange rate | ✅ |
| Store results persistently in MySQL database | ✅ |
| All data exposed via REST Endpoints | ✅ |
| Cached summary: Top 5 countries by estimated GDP | ✅ |
| Summary rendered as auto-generated image | ✅ |
| Dedicated endpoint to serve image | ✅ |
| Retry-safe refresh using Sequelize transaction | ✅ |
| Filtering by region, name & currency | ✅ |
| Sorting by GDP, population & name | ✅ |
| Delete country record safely | ✅ |
| Automated testing suite with Jest | ✅ |
| External API failure handling | ✅ |

🛠 Tech Stack
| Tool | Usage |
| --------------------- | ------------------------------ |
| **Node.js + Express** | Server & Routing |
| **Sequelize ORM** | Database models + Transactions |
| **MySQL** | Persistent Storage |
| **Axios** | API Calls |
| **sharp** | Image generation |
| **Jest + Supertest** | Automated Testing |
| **Nock** | External API mocking |

📦 Installation & Setup

# Clone repository

git clone <repo-url>
cd country-currency-exchange-API

# Install dependencies

npm install

# Setup environment variables

cp .env.example .env # or manually create .env

# Start the server (dev mode)

npm run dev

✅ Server runs on:
http://localhost:6000

🔑 Required .env File
PORT=6000
DB_HOST=localhost
DB_PORT =
DB_USER=root
DB_PASSWORD=
DB_NAME=countrydb

📌 API Endpoints Documentation
✅ Refresh & Sync Data
Fetches latest countries & currency exchange rates, saves to DB, generates summary screenshot.

| Method   | Endpoint             |
| -------- | -------------------- |
| **POST** | `/countries/refresh` |

✅ Response Example:
{
"message": "Countries data refreshed successfully",
"total_countries": 250,
"last_refreshed_at": "2025-10-29T00:22:05.439Z",
"image": "/countries/image"
}

✅ Get All Countries + Filters & Sorting
| Query | Type | Example |
| -------- | ------ | ---------------- |
| region | string | `?region=Europe` |
| currency | string | `?currency=USD` |
| sort | string | `?sort=gdp_desc` |
| Method | Endpoint |
| ------- | ------------ |
| **GET** | `/countries` |

✅ Get Single Country
| Method | Endpoint |
| ------- | ------------------ |
| **GET** | `/countries/:name` |

✅ Delete Country
| Method | Endpoint |
| ---------- | ------------------ |
| **DELETE** | `/countries/:name` |

✅ Get System Status
| Method | Endpoint |
| ------- | --------- |
| **GET** | `/status` |

✅ Summary Image Endpoint
| Method | Endpoint |
| ------- | ------------------ |
| **GET** | `/countries/image` |
Returns cached image:
📌 Top 5 countries ranked by estimated GDP

💾 Database Model Structure
| Column | Type |
| ------------- | ------- |
| name | STRING |
| capital | STRING |
| region | STRING |
| currency_code | STRING |
| exchange_rate | FLOAT |
| population | INTEGER |
| estimated_gdp | FLOAT |

🔍 Project Architecture
📦 project-root
├── controllers/
├── routes/
├── models/
├── utils/
│ └── image.js (summary image generator)
├── cache/ (stores summary.png)
├── tests/ (Jest integration tests)
└── index.js (Server entry)
