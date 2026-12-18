# Məlahir Həsənov — 3D portfolio

Ustanın dəzgahı: hər əşya bir işdir. Vite + React + TypeScript + React Three Fiber.

```
npm install
npm run dev       # http://localhost:5173
npm run build     # dist/ qovluğu Netlify-a yüklənir
```

## Əlüstünü portfolionun içində canlı açmaq

Hazırda Əlüstü (elustu.netlify.app) belə başlıqlar göndərir:

    Content-Security-Policy: ... frame-ancestors 'none'
    X-Frame-Options: DENY

Ona görə "Burada sına" düyməsi indi ekran görüntülərini və "Yeni pəncərədə aç" linkini göstərir.
Canlı açılması üçün:

1. Əlüstü layihəsində (netlify.toml və ya `_headers`) `frame-ancestors 'none'` dəyərini
   portfolionun dəqiq ünvanı ilə əvəz et, məsələn:
   `frame-ancestors https://melahirhasanov.netlify.app`. CSP-nin qalan hissəsinə toxunma.
2. `X-Frame-Options: DENY` başlığını sil (frame-ancestors onu əvəz edir).
3. Əlüstü `Permissions-Policy` göndərirsə, `geolocation`-a portfolionun ünvanını əlavə et.
4. Portfolioda Netlify mühit dəyişəni qoy: `VITE_ELUSTU_EMBED=true` və yenidən build et.

Qeyd: iki sayt fərqli domendə olduğu üçün brauzer iframe-in içində girişi (cookie və
localStorage) ayrıca saxlaya bilər. Giriş işləmirsə, ziyarətçi "Yeni pəncərədə aç" ilə davam edir.

## Fayllar

- `src/store.ts`: əşyaların yerləri və hər bölmənin kamera kadrı (`m`: telefon kadrı).
- `src/three/`: səhnə, işıq, kamera; `objects/` içində hər əşya.
- `src/App.tsx`: bütün mətn, menyu, hesablayıcı məntiqi.
- `public/_headers`: Netlify üçün təhlükəsizlik başlıqları (CSP və s.).
- `public/img/`: foto və Əlüstü ekran görüntüləri köhnə saytdan götürülüb.

Bütün 3D əşyalar kodla qurulub, xarici model və ya tekstur faylı yoxdur.
