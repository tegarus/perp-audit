# omnisend — recon (akun 1)

Kuai dari `sessions/current` setelah login. Semua endpoint REST pakai `brandID` dari sini.

## Identitas sesi — akun 1 (attacker)

| Field | Nilai |
| --- | --- |
| email | unpopularsociety51@gmail.com |
| userId | 6b357f0864ad953fb83665b0 |
| accountId | 6b357f08e4aa90be31c0b46c |
| brandId | 6b357f081eae7ac7181e8018 |
| role | owner |
| plan | freeV3, percobaan sampai 2027-01-29 |

Akun 2 (belum login): pamungkasmaksud@gmail.com — ID-nya menyusul.

## Bentuk otorisasi

- `brandId` dikirim oleh klien di path/query, bukan diturunkan dari sesi
- Tidak ada header tenant terpisah; `REST/auth/v1/sessions/current` yang memberi izin awal
- Pola URL: `/REST/<servis>/v<N>/<resource>?brandId=...` dan varian di path

## Endpoint yang sudah terlihat (semua 200 di akun sendiri)

| Method | Path | Balikin |
| --- | --- | --- |
| GET | `/REST/auth/v1/sessions/current` | identitas lengkap + array `permissions` |
| GET | `/REST/brands/v1/brand` | data brand (alamat, mata uang, setting) |
| GET | `/REST/accounts/v1/accounts` | daftar akun + brand + role |
| GET | `/REST/users/v2/current` | profil user |
| GET | `/REST/brandsDomains/v2/selectedDomains` | domain pengirim campaign |
| GET | `/REST/plans/v1/plan` | plan aktif |
| GET | `/REST/emailSettings/restrictions` | flag campaign/automation |
| GET | `/REST/subscriptions/v1/trial/plan` | `{"isAvailable":false}` |

## Kandidat

1. **IDOR `brandId`** — tukar ke brand milik akun 2, lihat apakah data nyebrang
2. **`/REST/users/v2/` + `userId`** — profil user lain
3. **`/REST/accounts/v1/accounts`** — apakah `accountId` bisa dipakai lintas akun
4. Registrasi: `metadata.id` + `hash` dikirim klien — potensi takeover bila `hash` tak divalidasi
5. Email/password registrasi dienkripsi pakai `iv`+`key` dari `/REST/webRegistration/v1/keys`

## Catatan lingkungan

- WARP dimatikan selama audit (awalnya bikin akun ke-suspend)
- Profil Chrome persisten per akun, `navigator.webdriver` dipalsukan
- reCAPTCHA nolak di headless; semua langkah harus headful
