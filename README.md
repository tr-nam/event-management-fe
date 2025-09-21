# Event Management Frontend (React 18)

## Công nghệ sử dụng

* React 18
* Vite
* TailwindCSS
* Axios (hoặc fetch) để gọi API

## Clone dự án

```bash
git clone git@github.com:tr-nam/event-management-fe.git
cd event-management-fe
git checkout develop
```

## Cấu trúc dự án

```
event-management-fe/
├── src/
│   ├── components/
│   ├── pages/
│   ├── App.jsx
│   └── main.jsx
├── public/
├── package.json
├── vite.config.js
└── jsconfig.json
```

## Cài đặt

1. Cài Node.js >= 18
2. Cài các gói phụ thuộc

```bash
npm install
```

3. Chạy project

```bash
npm run dev
```

4. Build để deploy

```bash
npm run build
```

## Biến môi trường

Tạo file `.env` ở root nếu cần:

```
VITE_API_URL=http://localhost:8000/api/v1
```

## Lưu ý

* Sử dụng alias `@` để import từ thư mục `src/`
* Đảm bảo backend Laravel đang chạy và cho phép CORS từ frontend.
* Khi dùng Postman để test API, nhớ cấu hình CSRF token nếu cần.
