# CineVault | Movie & TV Show Discovery Platform

A modern, interactive, and responsive movie and TV show discovery platform built with Vanilla JavaScript, Tailwind CSS v4, and Vite. Powered by the Watchmode API, CineVault allows users to explore movies and TV shows, search for titles, view detailed information, discover cast members, and create a personal watchlist. The application also integrates the Wikimedia Commons API to retrieve cast portraits and uses LocalStorage to persist saved titles across browser sessions. Its cinematic dark interface provides an engaging experience for discovering your next favorite movie or series.

<p dir="rtl" align="right">
یک پلتفرم مدرن، تعاملی و کاملاً واکنش‌گرا برای جستجو و کشف فیلم‌ها و سریال‌ها؛ ساخته‌شده با JavaScript (Vanilla)، Tailwind CSS نسخه ۴ و Vite. این پروژه با استفاده از Watchmode API امکان جستجوی فیلم‌ها و سریال‌ها، مشاهده اطلاعات کامل عناوین، آشنایی با بازیگران و ساخت یک واچ‌لیست شخصی را فراهم می‌کند. همچنین برای دریافت تصاویر بازیگران از Wikimedia Commons API و برای ذخیره‌سازی عناوین موردعلاقه از LocalStorage استفاده شده است. رابط کاربری تاریک و سینمایی پروژه، تجربه‌ای جذاب برای پیدا کردن فیلم یا سریال بعدی کاربران فراهم می‌کند.
</p>

## Table of Contents

- [Demo](#demo)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Author](#author)

## Demo

[Live Demo](https://ali-mirzaei-dev.github.io/CineVault/)

## Features

- **Movie & TV Show Discovery | کشف فیلم و سریال:**

  <p dir="rtl" align="right">
  امکان مشاهده و کشف مجموعه‌ای از فیلم‌ها و سریال‌های منتخب در بخش‌های مختلف سایت، همراه با اطلاعاتی مانند عنوان، سال انتشار و امتیاز کاربران.
  </p>

- **Dynamic Search | جستجوی پویا:**

  <p dir="rtl" align="right">
  جستجوی فیلم‌ها و سریال‌ها با استفاده از Watchmode API و نمایش نتایج به‌صورت یک لیست پیشنهادی. درخواست‌های جستجو با استفاده از Debounce مدیریت می‌شوند تا از ارسال درخواست‌های غیرضروری به API جلوگیری شود.
  </p>

- **Detailed Title Information | اطلاعات کامل فیلم و سریال:**

  <p dir="rtl" align="right">
  نمایش اطلاعات تکمیلی هر عنوان شامل خلاصه داستان، امتیاز کاربران، امتیاز منتقدان، ژانرها، تاریخ انتشار، مدت‌زمان، اطلاعات شبکه پخش و سایر جزئیات موجود در API.
  </p>

- **Dynamic Cast Information | اطلاعات بازیگران:**

  <p dir="rtl" align="right">
  دریافت اطلاعات بازیگران و عوامل هر عنوان از Watchmode API و استفاده از Wikimedia Commons API برای جستجو و نمایش تصاویر بازیگران.
  </p>

- **Interactive Hero Slider | اسلایدر تعاملی:**

  <p dir="rtl" align="right">
  نمایش عناوین منتخب در یک اسلایدر سینمایی با استفاده از Swiper.js، همراه با افکت‌های حرکتی، قابلیت پیمایش و طراحی واکنش‌گرا.
  </p>

- **Personal Watchlist | واچ‌لیست شخصی:**

  <p dir="rtl" align="right">
  امکان اضافه کردن فیلم‌ها و سریال‌های موردعلاقه به واچ‌لیست شخصی و حذف آن‌ها در هر زمان. اطلاعات واچ‌لیست با استفاده از LocalStorage ذخیره می‌شوند تا پس از رفرش یا بستن مرورگر نیز باقی بمانند.
  </p>

- **Dynamic Detail Panel | پنل نمایش جزئیات:**

  <p dir="rtl" align="right">
  نمایش اطلاعات هر فیلم یا سریال در یک پنل جزئیات تعاملی، بدون نیاز به بارگذاری مجدد صفحه یا جابه‌جایی بین صفحات مختلف.
  </p>

- **API Integration & Proxy | ارتباط با API و پروکسی:**

  <p dir="rtl" align="right">
  دریافت اطلاعات فیلم‌ها و سریال‌ها از Watchmode API از طریق یک Cloudflare Worker Proxy. این ساختار امکان نگهداری API Key در محیط امن Cloudflare را فراهم می‌کند و از قرار گرفتن مستقیم آن در کد سمت کاربر جلوگیری می‌کند.
  </p>

- **Loading States | وضعیت بارگذاری:**

  <p dir="rtl" align="right">
  نمایش یک لایه بارگذاری اختصاصی هنگام دریافت اطلاعات عناوین، همراه با افکت Blur برای پس‌زمینه و مدیریت وضعیت درخواست‌ها.
  </p>

- **Toast Notifications | اعلان‌های تعاملی:**

  <p dir="rtl" align="right">
  نمایش اعلان‌های کوتاه برای اطلاع‌رسانی درباره عملیات مختلف مانند اضافه کردن یا حذف عناوین از واچ‌لیست و نمایش خطاهای احتمالی.
  </p>

- **Static Data Optimization | بهینه‌سازی درخواست‌های API:**

  <p dir="rtl" align="right">
  استفاده از داده‌های محلی JSON برای عناوین منتخب و ثابت پروژه، به‌منظور کاهش درخواست‌های غیرضروری به API و بهبود عملکرد برنامه.
  </p>

- **Fully Responsive | کاملاً واکنش‌گرا:**

  <p dir="rtl" align="right">
  طراحی واکنش‌گرا با استفاده از breakpointهای Tailwind CSS برای نمایش مناسب رابط کاربری در موبایل، تبلت و دسکتاپ.
  </p>

- **Custom Footer | فوتر اختصاصی:**

  <p dir="rtl" align="right">
  فوتر اختصاصی شامل تصویر پروفایل توسعه‌دهنده، عنوان شغلی و لینک‌های ارتباطی GitHub، LinkedIn، Instagram و Gmail.
  </p>

## Screenshots

<p align="center">
  <img src="src/assets/images/hero.jpg" alt="CineVault Main Dashboard" width="85%">
</p>

<p align="center">
  <b>Main Dashboard</b>
</p>

<p align="center">
  <img src="src/assets/images/search.jpg" alt="CineVault Search Results" width="85%">
</p>

<p align="center">
  <b>Search Results</b>
</p>

<p align="center">
  <img src="src/assets/images/detailPanel.jpg" alt="CineVault Title Details" width="85%">
</p>

<p align="center">
  <b>Title Details</b>
</p>

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Semantic markup and DOM structure |
| Tailwind CSS v4 | Utility-first styling and responsive layouts |
| JavaScript (Vanilla) | API integration, DOM manipulation, dynamic rendering, and interactions |
| Watchmode API | Movie and TV show search, details, ratings, and cast information |
| Wikimedia Commons API | Cast portrait search and image retrieval |
| Cloudflare Workers | Secure API proxy for Watchmode requests |
| LocalStorage | Persistent watchlist data |
| Swiper.js | Interactive hero slider and navigation |
| Vite | Development server and production build |

## Project Structure

```text
CineVault/
│
├── public/
│   └── images/
│       ├── staticImages/
│       └── default-avatar.webp
│
├── src/
│   ├── css/
│   │   └── style.css
│   │
│   ├── assets/ 
│   │   ├── font
│   │   └── images
│   │
│   ├── javascript/
│   │   └── app.js
│   │
│   └── data/
│       └── titles.json
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── .gitignore
```

## Installation

1. Clone the repository:

```bash
git clone https://github.com/ali-mirzaei-dev/CineVault.git
```

2. Navigate to the project directory:

```bash
cd CineVault
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL provided by Vite in your browser.

## Author

**Ali Mirzaei** – Frontend Developer

- [GitHub](https://github.com/ali-mirzaei-dev)
- [LinkedIn](https://www.linkedin.com/in/ali-mirzaei-dev/)
- [Instagram](https://instagram.com/ali.mirzaei.dev)
- [Email](mailto:ali.mirzaei.kt@gmail.com)
