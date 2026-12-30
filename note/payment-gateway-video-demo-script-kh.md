# 🎬 ស្គ្រីបថតវីដេអូបទបង្ហាញ៖ Payment Gateway Integration (Bakong KHQR + Stripe + Microservices)

> **កិច្ចការ (Assignment)៖** VIII. Assignment — Implement Payment Gateway Integration  
> **ពិន្ទុវីដេអូ៖** +20 pts (នៃពិន្ទុសរុប 100 pts) | **ថ្ងៃផុតកំណត់៖** 31-December-2026, 11:59 PM  
> **គោលបំណងឯកសារនេះ៖** ណែនាំលម្អិតពី **កន្លែងដែលត្រូវបើកបង្ហាញលើអេក្រង់ (Where to Record)**, **សកម្មភាពត្រូវចុច (Actions)** និង **អត្ថបទនិយាយជាភាសាខ្មែរ (Voiceover Script)** តាមលំដាប់លំដោយ ដើម្បីឱ្យគ្រប់លក្ខខណ្ឌដាក់ពិន្ទុទាំងអស់ ១០០%។

---

## 🛠️ ផ្នែកទី ០៖ ការរៀបចំមុនពេលចុច Record (Pre-Recording Checklist)

### ១. ការដាក់ Logo ក្នុងកម្មវិធីថត (OBS Studio / Video Editor) — **សំខាន់ខ្លាំងតាមលក្ខខណ្ឌសាលា!**
សូមដាក់ Logo ទាំង ៣ នៅផ្នែកខាងលើតាមខ្នាតផ្លូវការរបស់ ISTAD (Canvas 1920×1080 / 3840×2160 តាម Template សាលា)៖
- **ខាងឆ្វេង (Left Side)៖**
  - **ISTAD Logo** → `Scale: 10%` | `Position: x = -1681, y = 958`
- **ខាងស្តាំ (Right Side)៖**
  - **MTPC Logo** → `Scale: 22%` | `Position: x = 1030, y = 958`
  - **CBRD Logo** → `Scale: 11%` | `Position: x = 1673, y = 958`

### ២. សេវាកម្មទាំងអស់ដែលត្រូវបើកឱ្យដំណើរការជាមុន (Running Services)
សូមប្រាកដថា Containers និង Services ខាងក្រោមកំពុងដំណើរការទាំងអស់៖
1. **Docker Containers:** `ite-postgres` (`:9543`), `mongodb` (`:2026`), `consul-server` (`:8500`)
2. **Spring Boot Microservices (`istad-ite-project`)៖**
   - `iam-service` (`http://localhost:9000`)
   - `product-service` (`http://localhost:8085` & gRPC `:9096`)
   - `customer-service` (`http://localhost:9091`)
   - `order-service` (`http://localhost:8081`)
   - `gateway-server` (`http://localhost:9095`)
3. **FastAPI Payment Service (`payment-service-fastapi`)៖**
   - `uvicorn app.main:app --host 0.0.0.0 --port 8000` (`http://localhost:8000`)
4. **Stripe CLI Webhook Listener (បើកទុកក្នុង Terminal ១ ដាច់ដោយឡែកដើម្បីថតបង្ហាញ)៖**
   ```powershell
   stripe listen --forward-to localhost:8000/api/payments/webhooks/stripe
   ```
   *(កុំភ្លេចចម្លង `whsec_...` ដាក់ចូល `STRIPE_WEBHOOK_SECRET` ក្នុង `payment-service-fastapi/.env` ជាមុន)*
5. **Next.js E-Commerce Website (`ecommerce-web`)៖**
   - `npm run dev` (`http://localhost:3001`)
6. **ទូរស័ព្ទដៃ (Mobile Banking App)៖**
   - ត្រៀមកម្មវិធីធនាគារពិតប្រាកដ (Bakong / ABA / ACLEDA / Wing) សម្រាប់ស្កេនបង់ប្រាក់ `$0.10` លើទំនិញ `ISTAD Sticker Pack (Bakong Test)`។

### ៣. ផ្ទាំងកម្មវិធី និង Browser Tabs ដែលគួរបើកត្រៀមទុកជាមុន
- **Browser Tab 1:** `http://localhost:8500/ui` — **Consul UI** (បង្ហាញ Services ទាំង ៦ ពណ៌បៃតង)
- **Browser Tab 2:** `http://localhost:8000/docs` — **FastAPI Swagger UI**
- **Browser Tab 3:** `http://localhost:3001` — **ISTAD Shop Website**
- **IDE Window 1 (VS Code / PyCharm):** បើក Project `D:\ISTAD\microservices\fastapi\payment-service-fastapi`
- **IDE Window 2 (IntelliJ IDEA):** បើក Project `D:\ISTAD\microservices\istad-ite-project`
- **Terminal Window:** បែងចែកជា ២ ផ្ទាំង (ផ្ទាំងទី ១ បង្ហាញ `stripe listen`, ផ្ទាំងទី ២ បង្ហាញ Log របស់ `payment-service-fastapi` ឬសម្រាប់វាយ `bakong_cli.py`)

---

## ⏱️ គម្រោងពេលវេលាវីដេអូសរុប (12 – 15 នាទី)

| ឈុត (Scene) | ខ្លឹមសារត្រូវបង្ហាញតាម Rubric | រយៈពេលប៉ាន់ស្មាន |
| :--- | :--- | :---: |
| **Scene 1** | សេចក្តីផ្តើម និងការពន្យល់ស្ថាបត្យកម្មប្រព័ន្ធរួម + Consul Service Discovery | 2:00 |
| **Scene 2** | ពន្យល់កូដបង្កើត KHQR ពីសូន្យ (TLV, CRC-16, MD5) និង Bakong 10 APIs (`httpx`, 401 renew, quota) | 3:00 |
| **Scene 3** | ពន្យល់កូដ Stripe Integration, Webhook Signature និងបង្ហាញ 4 UI Modes ផ្ទាល់លើ Website | 2:30 |
| **Scene 4** | **Full Flow លើកទី ១៖** ចាប់ពី Login → Cart → Checkout → បង់ប្រាក់ពិតតាម **Bakong KHQR** → Paid Order | 2:30 |
| **Scene 5** | **Full Flow លើកទី ២៖** ចាប់ពី Login → Cart → Checkout → បង់ប្រាក់តាម **Stripe Elements** → Paid Order | 2:00 |
| **Scene 6** | បង្ហាញ **Error Cases** (Declined Card, 3DS Card, Expired QR, Invalid Token → 401, Double Pay → 409) | 2:30 |
| **Scene 7** | សេចក្តីសន្និដ្ឋានបញ្ចប់ | 0:30 |

---

# 🎬 ស្គ្រីបថតតាមឈុតនីមួយៗ (Scene-by-Scene Script & Where to Record)

---

## 📍 Scene 1: សេចក្តីផ្តើម និងស្ថាបត្យកម្មប្រព័ន្ធ (Architecture Overview)

### 🖥️ កន្លែងត្រូវបើកថតលើអេក្រង់ (Where to Record):
1. ចាប់ផ្តើមនៅលើ **Browser Tab 1 (`http://localhost:8500/ui/dc1/services`)** បង្ហាញបញ្ជី Services ទាំងអស់ដែលបានចុះឈ្មោះក្នុង **HashiCorp Consul** (`iam-service`, `product-service`, `customer-service`, `order-service`, `payment-service`, `gateway-server`)។
2. ប្ដូរទៅ **Browser Tab 2 (`http://localhost:8000/docs`)** បង្ហាញ Endpoints ទាំង ៤ របស់ FastAPI Payment Service (`POST /api/payments`, `GET /api/payments/{payment_id}`, `GET /api/payments/{payment_id}/qr`, `POST /api/payments/webhooks/stripe`)។
3. បង្ហាញរចនាសម្ព័ន្ធ Folder ក្នុង **IDE (`payment-service-fastapi/app/`)**៖ `routers/`, `schemas/`, `services/`, `clients/` និង **`istad-ite-project/microservices/`** + **`ecommerce-web/src/`**។

### 🎙️ អត្ថបទនិយាយ (Khmer Script):
> *"ជម្រាបសួរលោកគ្រូ និងអ្នកគ្រូ! ថ្ងៃនេះខ្ញុំបាទ/នាងខ្ញុំសូមធ្វើបទបង្ហាញពីគម្រោង **Payment Gateway Integration** ដែលបង្កើត **Payment Service ដោយប្រើ FastAPI** ភ្ជាប់ជាមួយប្រព័ន្ធ **Spring Boot E-Commerce Microservices** និង **Next.js Website** ដោយគាំទ្រការទូទាត់ប្រាក់ទាំង **Bakong KHQR** និង **Stripe**។*
>
> *ជាដំបូង ខ្ញុំសូមពន្យល់ពីស្ថាបត្យកម្មរួមរបស់ប្រព័ន្ធ៖*
> - *សេវាកម្មទាំងអស់ត្រូវបានចុះឈ្មោះទៅក្នុង **HashiCorp Consul Service Registry (Port 8500)** ហើយហៅរកគ្នាដោយប្រើ **Service Name** ជំនួសឱ្យ Hardcoded URL។*
> - *នៅពេលអតិថិជនចូលប្រើ **Website (`ecommerce-web` Port 3001)** អតិថិជន Login តាម **IAM Service (Spring Authorization Server, OAuth 2.1 + PKCE)** ដើម្បីទទួលបាន JWT Access Token។*
> - *រាល់ API Request ពី Website រត់ឆ្លងកាត់ **Spring Cloud Gateway (`gateway-server` Port 9095)** ទៅកាន់៖*
>   1. ***Product Service*** *(សម្រាប់ទាញបញ្ជីទំនិញ និងព័ត៌មានលម្អិត)*
>   2. ***Customer Service*** *(សម្រាប់ទាញ Profile របស់អតិថិជនពេល Checkout)*
>   3. ***Order Service*** *(សម្រាប់បង្កើតការកម្ម៉ង់ទិញ ដោយ Order Service ទាញតម្លៃពិតពី Product Service តាម gRPC)*
>   4. ***FastAPI Payment Service*** *(រៀបចំជា Layer ស្អាតមាន `routers`, `schemas`, `services` និង `clients` ដាច់ដោយឡែករវាង Bakong និង Stripe រក្សាទុកទិន្នន័យក្នុង PostgreSQL `db_payment`)*។
> - *ចំណុចសុវត្ថិភាពសំខាន់បំផុតគឺ **Payment Service មិនទទួលចំនួនទឹកប្រាក់ (Amount) ពី Website ដាច់ខាត** គឺវាផ្ទៀងផ្ទាត់ JWT ជាមួយ `iam-service` រួចហៅទៅសួរតម្លៃសរុបផ្ទាល់ពី `order-service`។ នៅពេលការបង់ប្រាក់ជោគជ័យ ទើប Payment Service ហៅ `POST /api/orders/{id}/pay` ជាមួយ `X-Internal-Key` ដើម្បីប្តូរស្ថានភាព Order ទៅជា `PAID`។"*

---

## 📍 Scene 2: ការបង្កើត KHQR ពីសូន្យ (TLV, CRC-16, MD5) និង Bakong 10 APIs

### 🖥️ កន្លែងត្រូវបើកថតលើអេក្រង់ (Where to Record):
1. **កន្លែងទី ១ — បើកឯកសារ `D:\ISTAD\microservices\fastapi\payment-service-fastapi\app\services\khqr.py`៖**
   - អូសបង្ហាញ Function `tlv()` (បន្ទាត់ 7–11)
   - បង្ហាញ Function `crc16()` (បន្ទាត់ 14–22) និង `md5_hex()` (បន្ទាត់ 25–26)
   - បង្ហាញ Function `build_khqr()` (បន្ទាត់ 40–65) ដោយចង្អុលបង្ហាញ Tags សំខាន់ៗ (`00`, `01`=`12`, `29`, `53`, `54`, `59`, `62`, `99`, `6304`)។
2. **កន្លែងទី ២ — បើកឯកសារ `D:\ISTAD\microservices\fastapi\payment-service-fastapi\app\clients\bakong.py`៖**
   - បង្ហាញ `httpx.AsyncClient` ជាមួយ `timeout=10.0` និង `Authorization: Bearer` (បន្ទាត់ 11–29)
   - បង្ហាញ `_call()` ដែលចាប់ `response.status_code == 401` ជាមួយ `asyncio.Lock()` ហៅ `renew_token()` រួច Retry តែ **១ ដងគត់** (បន្ទាត់ 31–44)
   - អូសចុះក្រោមបង្ហាញ Methods ទាំង **10 Bakong Open APIs** (`# 1` ដល់ `# 10`, បន្ទាត់ 47–100)។
3. **កន្លែងទី ៣ — បើកឯកសារ `app\services\quota.py` និង `app\services\payments.py`៖**
   - បង្ហាញ `quota_counter` (កំណត់ 100 requests/day ក្នុងតារាង `bakong_usage`)។
   - ក្នុង `app\services\payments.py` បង្ហាញ `_matches()` (បន្ទាត់ 149–153៖ ផ្ទៀងផ្ទាត់ `to_account_id`, `currency`, `amount`), `check_bakong()` (ប្រើ `check_transaction_by_md5_list` ម្តងបានដល់ 50 QRs) និង `tick()` (Exponential backoff `15 * 2^check_count`)។
4. *(ជម្រើសបន្ថែម)* នៅក្នុង Terminal សាកល្បងវាយ Command ១ ដើម្បីបង្ហាញការហៅ Bakong API ផ្ទាល់៖
   ```powershell
   python -m scripts.bakong_cli check_bakong_account vathanak_thai@bkrt
   ```

### 🎙️ អត្ថបទនិយាយ (Khmer Script):
> *"ឥឡូវខ្ញុំសូមបង្ហាញផ្នែកទី ១ គឺ **Bakong KHQR Integration**។*
>
> *នៅក្នុងឯកសារ `app/services/khqr.py` ខ្ញុំបានសរសេរកូដបង្កើត **Dynamic KHQR ពីសូន្យដោយខ្លួនឯង** តាមស្តង់ដារ EMVCo ដោយមិនប្រើ Library KHQR ស្រាប់ឡើយ៖*
> 1. *អនុគមន៍ `tlv()` បំប្លែងទិន្នន័យនីមួយៗជាទម្រង់ **Tag (២ ខ្ទង់) + Length (២ ខ្ទង់) + Value**។*
> 2. *នៅក្នុង `build_khqr()` យើងដាក់បញ្ចូល Tag `01` តម្លៃ `12` សម្រាប់ Dynamic QR, Tag `29` សម្រាប់គណនី Bakong របស់អ្នកលក់, Tag `53` សម្រាប់រូបិយប័ណ្ណ (`840` សម្រាប់ USD និង `116` សម្រាប់ KHR), Tag `54` សម្រាប់ចំនួនទឹកប្រាក់, Tag `62` សម្រាប់លេខវិក្កយបត្រ (Bill Number) និង Tag `99` សម្រាប់កាលបរិច្ឆេទបង្កើត និងពេលផុតកំណត់ (Expiry Time)។*
> 3. *ចុងក្រោយ យើងភ្ជាប់ `"6304"` រួចគណនា **CRC-16/CCITT-FALSE** (Polynomial `0x1021`, Initial `0xFFFF`) ដើម្បីបិទបញ្ចប់ខ្សែអក្សរ QR និងប្រើ `md5_hex()` បង្កើតលេខសម្គាល់ **MD5** សម្រាប់តាមដានប្រតិបត្តិការ។*
>
> *បន្ទាប់មក នៅក្នុង `app/clients/bakong.py` ខ្ញុំបាន Implement **Bakong Open APIs ទាំង ១០ Endpoints** ដោយប្រើ `httpx.AsyncClient` ជាមួយ Timeout 10 វិនាទី និង Bearer Token។ ប្រសិនបើ Bakong ឆ្លើយតប HTTP `401` កូដក្នុង `_call()` នឹងចាក់សោ `asyncio.Lock()` ទៅហៅ `/v1/renew_token` ដោយស្វ័យប្រវត្តិ រួចផ្ញើសំណើដើមម្តងទៀតតែ ១ ដងគត់។*
>
> *ដើម្បីគោរពតាមដែនកំណត់ **100 Requests ក្នុងមួយថ្ងៃ** របស់ Bakong៖*
> - *ទី ១៖ យើងរាប់ចំនួនការហៅប្រចាំថ្ងៃក្នុងតារាង `bakong_usage` (`quota.py`)។*
> - *ទី ២៖ ពេល Website Poll សួរស្ថានភាពតាម `GET /api/payments/{id}` គឺវាអានតែពី PostgreSQL ប៉ុណ្ណោះ មិនប្រើ Quota របស់ Bakong ឡើយ។*
> - *ទី ៣៖ Background task `tick()` ប្រើ **Exponential Backoff** (រង់ចាំយូរជាងមុនបន្តិចម្តងៗពី 15s រហូតដល់ 300s) និងប្រមូល QR ច្រើនរហូតដល់ ៥០ មកពិនិត្យរួមគ្នាតែ ១ Request តាម `/v1/check_transaction_by_md5_list`។ មុននឹងកំណត់ថា `PAID` អនុគមន៍ `_matches()` ត្រួតពិនិត្យផ្ទៀងផ្ទាត់ទាំង **គណនីអ្នកទទួល (`to_account_id`), រូបិយប័ណ្ណ (`currency`) និងចំនួនទឹកប្រាក់ (`amount`)** ឱ្យត្រូវគ្នា ១០០% ជាមុនសិន។"*

---

## 📍 Scene 3: ការពន្យល់ Stripe Integration, Webhook និងបង្ហាញ 4 UI Modes

### 🖥️ កន្លែងត្រូវបើកថតលើអេក្រង់ (Where to Record):
1. **កន្លែងទី ១ — បើកឯកសារ `D:\ISTAD\microservices\fastapi\payment-service-fastapi\app\clients\stripe_client.py` និង `app\routers\webhooks.py`៖**
   - បង្ហាញការប្រើ Stripe API version `2026-03-25.dahlia` និងការបញ្ជូន `ui_mode` (`hosted_page`, `embedded_page`, `form`, `elements`) ក្នុង `create_session()`។
   - បង្ហាញ `stripe.Webhook.construct_event(payload, stripe-signature, webhook_secret)` ក្នុង `webhooks.py` និងការផ្ទៀងផ្ទាត់ `amount_total` & `currency`។
2. **កន្លែងទី ២ — បើកឯកសារ `D:\ISTAD\microservices\fastapi\payment-service-fastapi\README.md` (បន្ទាត់ 40–47)៖**
   - បង្ហាញតារាងប្រៀបធៀប **Stripe UI modes ទាំង ៤**។
3. **កន្លែងទី ៣ — បើកកូដ Frontend ក្នុង `D:\ISTAD\microservices\istad-ite-project\ecommerce-web\src\features\payments\components\`៖**
   - បង្ហាញយ៉ាងខ្លីនូវ Component ទាំង ៤៖
     - `stripe-hosted-redirect.tsx` (`hosted_page`)
     - `stripe-embedded-checkout.tsx` (`EmbeddedCheckout` — `embedded_page`)
     - `stripe-form-checkout.tsx` (`CheckoutForm` — `form`)
     - `stripe-elements-checkout.tsx` (`PaymentElement` + Appearance API — `elements`)
4. **កន្លែងទី ៤ — បើកលើ Browser Website (`http://localhost:3001/payment/<orderId>`)៖**
   - *(ប្រើ Order PENDING មួយ)* ចុចប្តូរប៊ូតុង UI Mode ទាំង ៤ លើទំព័រ Payment ផ្ទាល់៖
     - ចុច **`Hosted Redirect`** → បង្ហាញប៊ូតុង Redirect ទៅ Stripe
     - ចុច **`Embedded Page`** → បង្ហាញទំព័រពេញរបស់ Stripe លោតចូលក្នុង Website យើង (`EmbeddedCheckout`)
     - ចុច **`Form`** → បង្ហាញទម្រង់ `CheckoutForm` របស់ Stripe នៅក្នុង Layout ទំព័រយើង
     - ចុច **`Elements (Custom)`** → បង្ហាញទំព័រ Payment ផ្ទាល់ខ្លួនរបស់យើងដែលប្រើ `PaymentElement` រចនាពណ៌ និង Layout ស៊ីគ្នាជាមួយ ISTAD Shop រួមជាមួយ Order Summary និងជម្រើសប្តូរទៅ Bakong KHQR។

### 🎙️ អត្ថបទនិយាយ (Khmer Script):
> *"បន្ទាប់មកគឺផ្នែកទី ២៖ **Stripe Integration និង Custom Payment Page**។*
>
> *នៅផ្នែក Backend (`stripe_client.py`) យើងប្រើ Stripe API version `2026-03-25.dahlia` ដែលគាំទ្រ UI Modes ទាំង ៤ ប្រភេទ ហើយយើងមិនពឹងផ្អែកលើការ Redirect មកទំព័រ Success ដើម្បីបញ្ជាក់ថាបានបង់ប្រាក់នោះទេ គឺយើងផ្ទៀងផ្ទាត់តាមរយៈ **Signed Webhook (`POST /api/payments/webhooks/stripe`)** ក្នុង `webhooks.py` ដោយឆែកហត្ថលេខា `stripe-signature` និងផ្ទៀងផ្ទាត់ចំនួនទឹកប្រាក់មុនពេលហៅ `mark_paid()`។*
>
> *ដូចដែលបានសរសេរប្រៀបធៀបក្នុង `README.md` និងបង្ហាញផ្ទាល់នៅលើទំព័រ Payment របស់យើង៖*
> 1. ***`hosted_page`***៖ Stripe ជាអ្នក Host ទំព័រទាំងស្រុង (Redirect ទៅវិបសាយ Stripe) កែបានតែ Logo/ពណ៌បន្តិចបន្តួច សមស្របពេលចង់ដាក់ឱ្យដំណើរការលឿនបំផុត។*
> 2. ***`embedded_page`*** (`EmbeddedCheckout`)៖ បង្ហាញទំព័រ Checkout ពេញរបស់ Stripe នៅក្នុងវិបសាយរបស់យើង ជួយរក្សាអតិថិជនកុំឱ្យចាកចេញពីវិបសាយ។*
> 3. ***`form`*** (`CheckoutForm`)៖ បង្ហាញតែទម្រង់បង់ប្រាក់របស់ Stripe នៅក្នុង Layout ទំព័ររបស់យើង។*
> 4. ***`elements`*** (`PaymentElement`)៖ ជាទម្រង់ដែលយើងយកមកប្រើជាទំព័រផ្លូវការចុងក្រោយ (Final Custom Payment Page) ព្រោះយើងអាចរចនា Layout និងប្រើ Appearance API ឱ្យស៊ីគ្នាទាំងស្រុងជាមួយវិបសាយ ISTAD Shop របស់យើង ដោយបង្ហាញ Order Summary នៅខាងស្តាំ និងអនុញ្ញាតឱ្យអតិថិជនជ្រើសរើសរវាង **Bakong KHQR** ឬ **Stripe Payment Methods**។"*

---

## 📍 Scene 4: Full Flow លើកទី ១ — ចាប់ពី Login រហូតដល់ Paid Order ដោយប្រើ **Bakong KHQR**

### 🖥️ កន្លែងត្រូវបើកថតលើអេក្រង់ (Where to Record):
1. បើក **`http://localhost:3001`** (ប្រសិនបើកំពុង Login សូមចុច **Logout** សិន ដើម្បីថតចាប់ពីជំហាន Login ដំបូងតាមលក្ខខណ្ឌ Assignment)។
2. ចុចប៊ូតុង **"Sign In with IAM"** → អេក្រង់ Redirect ទៅ **`http://localhost:9000/login`** (IAM Service) → វាយ Username & Password → Login ជោគជ័យត្រឡប់មក `http://localhost:3001` វិញ។
3. នៅលើទំព័រដើម (`Product Catalog` ទាញពី `product-service`) ចុចចូលមើល Detail ឬចុច **Add** លើទំនិញ **`ISTAD Sticker Pack (Bakong Test) - $0.10`**។
4. ចុចចូលទំព័រ **Cart (`/cart`)** → បង្ហាញទំនិញក្នុងកន្ត្រក → ចុច **"Proceed to Checkout"**។
5. នៅលើទំព័រ **Checkout (`/checkout`)**៖
   - ចង្អុលបង្ហាញ **Customer Profile Card** (ឈ្មោះ, អ៊ីមែល, លេខទូរស័ព្ទ, Segment ដែលទាញមកពី `customer-service` `/api/customers/me`)។
   - បង្ហាញអាសយដ្ឋានដឹកជញ្ជូន និងរូបិយប័ណ្ណ `USD` → ចុច **"Place Order & Continue to Payment"** (បង្កើត Order ស្ថានភាព `PENDING` ក្នុង `order-service`)។
6. នៅលើទំព័រ **Payment (`/payment/<orderId>`)**៖
   - ចុចជ្រើសរើសផ្ទាំង **"Bakong KHQR"**។
   - ចង្អុលបង្ហាញ៖ **រូបភាព QR Code**, **ចំនួនទឹកប្រាក់ `$0.10`**, **នាឡិកា Countdown (`04:59`...)**, និង **លេខ MD5**។
7. **យកទូរស័ព្ទដៃស្កេនបង់ប្រាក់ពិត `$0.10`** (អាចថតអេក្រង់ទូរស័ព្ទដាក់ជ្រុងតូចមួយ ឬប្រាប់គ្រូពេលកំពុងស្កេន)។
8. រង់ចាំប្រហែល ៥–១៥ វិនាទី នឹងឃើញទំព័រ Website ប្តូរដោយស្វ័យប្រវត្តិទៅទំព័រ **`/payment/result` ("Payment Confirmed!")**!
9. ចុច **"View Order Details"** (`/orders/<orderId>`) → បង្ហាញស្ថានភាព Order ប្តូរទៅជា **`PAID`** ព្រមទាំងបង្ហាញ `Payment ID` និង `Transaction Reference` (Bakong Transaction Hash)!

### 🎙️ អត្ថបទនិយាយ (Khmer Script):
> *"ឥឡូវខ្ញុំសូមបង្ហាញ **លំហូរពេញលេញលើកទី ១ (Full E-Commerce Flow #1)** ចាប់ពីការ Login រហូតដល់ទទួលបាន Paid Order ដោយបង់ប្រាក់ពិតប្រាកដតាម **Bakong KHQR**។*
>
> *ជំហានទី ១៖ ខ្ញុំចុច **Sign In with IAM** ដែលនាំទៅកាន់ `iam-service` តាមស្តង់ដារ OAuth 2.1 + PKCE។ ក្រោយពេល Login ជោគជ័យ Website ទទួលបាន JWT Access Token។*
>
> *ជំហានទី ២៖ នៅទំព័រហាង ទំនិញត្រូវបានទាញមកពី `product-service`។ ខ្ញុំជ្រើសរើសទំនិញតម្លៃ **$0.10** ដាក់ចូលក្នុងកន្ត្រក (Cart) រួចចូលទៅកាន់ទំព័រ Checkout។*
>
> *ជំហានទី ៣៖ នៅទំព័រ Checkout ប្រព័ន្ធទាញព័ត៌មាន Profile របស់អតិថិជនដោយស្វ័យប្រវត្តិពី `customer-service`។ ខ្ញុំចុច **Place Order** ហើយ `order-service` គណនាតម្លៃសរុប `$0.10` ពី `product-service` តាម gRPC រួចរក្សាទុក Order ក្នុងស្ថានភាព `PENDING`។*
>
> *ជំហានទី ៤៖ នៅលើទំព័រ Payment ខ្ញុំជ្រើសរើស **Bakong KHQR**។ FastAPI Payment Service អានតម្លៃ `$0.10` ពី `order-service` រួចបង្កើត Dynamic KHQR ភ្ជាប់ជាមួយនាឡិកា Countdown។ ឥឡូវនេះខ្ញុំធ្វើការស្កេនបង់ប្រាក់ពិតចំនួន `$0.10` តាមកម្មវិធីធនាគារលើទូរស័ព្ទដៃ។*
>
> *(ក្រោយស្កេនរួច)* ដូចលោកគ្រូ/អ្នកគ្រូបានឃើញ Background Poller របស់ Payment Service បានឆែកឃើញប្រតិបត្តិការតាម MD5 ផ្ទៀងផ្ទាត់គណនីទទួល និងទឹកប្រាក់ `$0.10` ត្រឹមត្រូវ រួចធ្វើបច្ចុប្បន្នភាពស្ថានភាពទៅជា **PAID** និងជូនដំណឹងទៅ `order-service` ភ្លាមៗ។ ពេលចូលមើលក្នុង **Order Details** យើងឃើញថា Order នេះបានប្តូរទៅជា **`PAID`** ជាមួយលេខ Bakong Transaction Hash យ៉ាងត្រឹមត្រូវ!"*

---

## 📍 Scene 5: Full Flow លើកទី ២ — ចាប់ពី Login រហូតដល់ Paid Order ដោយប្រើ **Stripe**

### 🖥️ កន្លែងត្រូវបើកថតលើអេក្រង់ (Where to Record):
1. ចុច **Logout** លើ Website រួចចុច **Sign In with IAM** ម្តងទៀត (ដើម្បីបំពេញលក្ខខណ្ឌ *"from login to a paid order: once with Bakong KHQR and once with Stripe"* ឱ្យគ្រប់ជ្រុងជ្រោយ)។
2. ជ្រើសរើសទំនិញមួយទៀត ឧទាហរណ៍ **`USB-C 7-in-1 Hub - $29.99`** → Add to Cart → `/cart` → Proceed to Checkout → Place Order។
3. នៅលើទំព័រ **Payment (`/payment/<orderId>`)**៖
   - ទុកជម្រើសលំនាំដើមគឺ **Stripe Payment** ជាមួយ **`ui_mode: elements`**។
   - រៀបចំអេក្រង់ឱ្យឃើញទាំង Browser និងផ្ទាំង Terminal ដែលកំពុងរត់ `stripe listen --forward-to localhost:8000/api/payments/webhooks/stripe` (ឬប្តូរទៅបង្ហាញ Terminal ភ្លាមក្រោយចុច Pay)។
4. បញ្ចូលលេខកាតសាកល្បងជោគជ័យរបស់ Stripe៖
   - Card Number: `4242 4242 4242 4242`
   - Expiry: ថ្ងៃណាក៏បាននាពេលអនាគត (ឧ. `12/30`) | CVC: `123`
5. ចុចប៊ូតុង **"Pay $29.99"**៖
   - បង្ហាញផ្ទាំង Terminal `stripe listen` ដែលលោត Event `checkout.session.completed` → `200 OK`!
   - បង្ហាញទំព័រ `/payment/result` លោត **"Payment Confirmed!"**។
   - ចុចចូលមើល **Order Details (`/orders/<orderId>`)** និងបញ្ជី **My Orders (`/orders`)** បង្ហាញ Order ទាំង ២ (១ បង់តាម Bakong, ១ បង់តាម Stripe) មានស្ថានភាព **`PAID`** ទាំងពីរ!

### 🎙️ អត្ថបទនិយាយ (Khmer Script):
> *"ឥឡូវខ្ញុំសូមបង្ហាញ **លំហូរពេញលេញលើកទី ២ (Full E-Commerce Flow #2)** ចាប់ពីការ Login រហូតដល់ Paid Order ដោយប្រើប្រាស់ **Stripe Elements**។*
>
> *ក្រោយពេល Login ចូលម្តងទៀត ខ្ញុំជ្រើសរើសទំនិញ `USB-C 7-in-1 Hub` តម្លៃ `$29.99` ដាក់ចូលកន្ត្រក រួចចូលទៅ Checkout និងចុច Place Order។*
>
> *នៅលើទំព័រ Custom Payment Page យើងប្រើ **Stripe Elements (`ui_mode: elements`)**។ ខ្ញុំវាយបញ្ចូលកាត Test របស់ Stripe `4242 4242 4242 4242` រួចចុចបង់ប្រាក់។*
>
> *នៅក្នុង Terminal របស់ Stripe CLI យើងឃើញថា Stripe បានផ្ញើ Signed Webhook `checkout.session.completed` មកកាន់ `/api/payments/webhooks/stripe` ដោយទទួលបាន `200 OK`។ Payment Service បានផ្ទៀងផ្ទាត់ហត្ថលេខា Webhook និងចំនួនទឹកប្រាក់ `$29.99` រួច Update ទៅកាន់ `order-service` ភ្លាមៗ។ នៅលើទំព័រ Order Details យើងឃើញថា Order ទី ២ នេះបានប្តូរទៅជា **`PAID`** ជាមួយលេខសម្គាល់ Stripe Checkout Session យ៉ាងជោគជ័យ!"*

---

## 📍 Scene 6: ការបង្ហាញករណីកំហុស និងសុវត្ថិភាព (Error Cases Demonstration)

> **សំខាន់៖** ផ្នែកនេះមាននៅក្នុង Rubric ទាំង Part 2, Part 3 និងផ្នែក Video (*declined card, card needing 3DS auth, expired QR, invalid token → 401, never pay twice*)។

### 🖥️ កន្លែងត្រូវបើកថត និងសកម្មភាព (Where to Record & Actions):

#### ករណីទី ១៖ កាតត្រូវបានបដិសេធ (Declined Card) និងកាតទាមទារ 3DS Authentication
1. បង្កើត Order ថ្មីមួយ (ស្ថានភាព `PENDING`) រួចចូលទៅ `/payment/<newOrderId>`។
2. **សាកល្បង Declined Card:** វាយលេខកាត `4000 0000 0000 0002` រួចចុច Pay → បង្ហាញសារកំហុសពណ៌ក្រហម **`"Your card was declined."`** នៅលើទំព័រផ្ទាល់ ហើយ Order នៅតែជា `PENDING` អាចសាកល្បងម្តងទៀតបាន។
3. **សាកល្បង 3D Secure Authentication Card:** វាយលេខកាត `4000 0000 0000 3155` រួចចុច Pay → បង្ហាញផ្ទាំង Popup ផ្ទៀងផ្ទាត់ **3D Secure** របស់ Stripe (អាចចុច Fail ឬ Complete ដើម្បីបង្ហាញគ្រូ)។

#### ករណីទី ២៖ Invalid / Tampered JWT Token → HTTP `401 Unauthorized`
1. នៅលើទំព័រ `/payment/<newOrderId>` ដដែល អូសចុះក្រោមបន្តិចទៅប្រអប់ **"JWT Security Demo (Test Invalid Bearer Token → HTTP 401)"**។
2. ចុចប៊ូតុង **"Send Tampered JWT"** → បង្ហាញលទ្ធផលលោតឡើងភ្លាមៗ៖
   `HTTP 401 — {"detail":"Invalid or expired token"}`
   *(ឬអាចវាយ `curl -i http://localhost:8000/api/payments -H "Authorization: Bearer invalid_token"` ក្នុង Terminal បន្ថែមក៏បាន)*។

#### ករណីទី ៣៖ KHQR ផុតកំណត់ (Expired QR) និងការបង្កើត QR ថ្មី
> 💡 **គន្លឹះថតឱ្យលឿន៖** មុនថតឈុតនេះ អាចកែ `QR_TTL_SECONDS=20` ក្នុង `payment-service-fastapi/.env` រួច Restart FastAPI ដើម្បីរង់ចាំតែ 20 វិនាទីប៉ុណ្ណោះលើវីដេអូ!
1. ប្តូរទៅផ្ទាំង **Bakong KHQR** → បង្ហាញនាឡិកា Countdown រាប់ថយក្រោយដល់ `00:00`។
2. ពេលផុតកំណត់ ទំព័របង្ហាញផ្ទាំងព្រមាន **"This KHQR has expired"** និងប៊ូតុង **"Generate New KHQR"**។
3. ចុច **"Generate New KHQR"** → បង្ហាញថាប្រព័ន្ធបិទ QR ចាស់ រួចបង្កើត Dynamic KHQR ថ្មី និងរាប់ម៉ោងសារជាថ្មីភ្លាមៗ!

#### ករណីទី ៤៖ ការពារមិនឱ្យបង់ប្រាក់ជាន់គ្នា ២ ដងលើ Order តែមួយ (Prevent Double Payment → `409`)
1. ចូលទៅកាន់ URL `/payment/<paidOrderId>` នៃ Order ដែលបានបង់ប្រាក់រួចហើយនៅ Scene 4 ឬ Scene 5។
2. បង្ហាញថា Website បិទមិនឱ្យបង់ម្តងទៀតទេ ដោយបង្ហាញផ្ទាំង **"Order Already Paid"**។
3. បើកឯកសារ `payment-service-fastapi/app/models.py` (បន្ទាត់ 29–34) បង្ហាញ Database Partial Unique Indexes ទាំង ២៖ `uq_one_pending_per_order` និង `uq_one_paid_per_order`។

### 🎙️ អត្ថបទនិយាយ (Khmer Script):
> *"ចុងក្រោយ ខ្ញុំសូមបង្ហាញពីការគ្រប់គ្រង **Error Cases និងសុវត្ថិភាព** ទាំង ៤ ករណី៖*
>
> *ករណីទី ១ — **Declined Card និង 3D Secure**៖ នៅពេលខ្ញុំសាកល្បងបង់ប្រាក់ជាមួយកាត `4000 0000 0000 0002` Stripe បដិសេធការទូទាត់ ហើយទំព័រយើងបង្ហាញសារកំហុស `'Your card was declined'` យ៉ាងច្បាស់ ដោយអតិថិជនអាចប្តូរកាត ឬប្តូរទៅបង់តាម Bakong KHQR វិញបានភ្លាមៗ។ ចំណែកកាត `4000 0000 0000 3155` ប្រព័ន្ធលោតផ្ទាំង **3D Secure Authentication** ដើម្បីផ្ទៀងផ្ទាត់សុវត្ថិភាពម្ចាស់កាត។*
>
> *ករណីទី ២ — **Invalid JWT Token (401 Unauthorized)**៖ នៅពេលខ្ញុំផ្ញើសំណើទៅ Payment Service ដោយប្រើប្រាស់ JWT Token ក្លែងក្លាយ ឬផុតកំណត់ ប្រព័ន្ធផ្ទៀងផ្ទាត់ជាមួយ JWKS របស់ `iam-service` ហើយបដិសេធភ្លាមៗជាមួយ Status **HTTP 401 Unauthorized**។*
>
> *ករណីទី ៣ — **Expired Bakong KHQR**៖ នៅពេលនាឡិកា Countdown របស់ KHQR រាប់ដល់សូន្យ QR ចាស់នឹងត្រូវប្តូរស្ថានភាពទៅជា `EXPIRED` មិនអាចប្រើបន្តទៀតបានទេ ហើយទំព័រផ្តល់ប៊ូតុង **Generate New KHQR** ឱ្យអតិថិជនស្នើសុំ QR ថ្មីបានយ៉ាងងាយស្រួល។ លើសពីនេះ ប្រសិនបើអតិថិជនជ្រុលស្កេន QR ចាស់ក្រោយពេលបង់តាមវិធីផ្សេងរួច ប្រព័ន្ធនឹងដាក់ទង់ `needs_refund = True` ដោយស្វ័យប្រវត្តិ។*
>
> *ករណីទី ៤ — **ការពារការបង់ប្រាក់ស្ទួន (Never Paid Twice)**៖ ប្រសិនបើអតិថិជនព្យាយាមបើកទំព័របង់ប្រាក់លើ Order ដែល `PAID` រួចហើយ ទាំង Frontend, Application Logic (HTTP 409 Conflict) និង PostgreSQL Partial Unique Indexes (`uq_one_pending_per_order` និង `uq_one_paid_per_order` ក្នុង `models.py`) ធានា ១០០% ថា Order មួយមិនអាចត្រូវបានបង់ប្រាក់ជាន់គ្នាពីរដងឡើយ។"*

---

## 📍 Scene 7: សេចក្តីសន្និដ្ឋានបញ្ចប់ (Closing Statement)

### 🖥️ កន្លែងត្រូវបើកថតលើអេក្រង់ (Where to Record):
- បង្ហាញទំព័រ **Customer Dashboard (`http://localhost:3001/dashboard`)** ដែលមានបង្ហាញ Profile អតិថិជន, ចំនួន Total Orders, Paid Orders និងតម្លៃសរុបដែលបានទូទាត់។

### 🎙️ អត្ថបទនិយាយ (Khmer Script):
> *"សរុបមក គម្រោង **Payment Gateway Integration** នេះបានសម្រេចពេញលេញតាមគ្រប់លក្ខខណ្ឌទាំងអស់ ដោយរួមបញ្ចូលទាំងការបង្កើត Dynamic Bakong KHQR ពីសូន្យ (TLV, CRC-16, MD5), ការហៅ Bakong Open APIs ទាំង ១០ ជាមួយការគ្រប់គ្រង Token និង Quota 100 ដង/ថ្ងៃ, ការភ្ជាប់ Stripe ទាំង ៤ UI Modes ជាមួយ Webhook Signature Verification, និងការតភ្ជាប់ជាមួយ Spring Boot Microservices តាមរយៈ HashiCorp Consul Service Discovery។*
>
> *ខ្ញុំបាទ/នាងខ្ញុំសូមអរគុណយ៉ាងជ្រាលជ្រៅដល់លោកគ្រូ និងអ្នកគ្រូ ដែលបានចំណាយពេលវេលាទស្សនាបទបង្ហាញនេះ។ សូមអរគុណ និងសូមជម្រាបលា!"*

---

## 💡 សន្លឹកត្រៀមឆ្លើយសំណួរគ្រូ (Quick Q&A Cheat Sheet)

1. **ហេតុអ្វីមិនផ្ញើ `amount` ពី Website ទៅ Payment Service?**
   - ព្រោះទិន្នន័យពី Browser អាចត្រូវបានក្លែងបន្លំ (Tamper តាម DevTools/Postman)។ Payment Service ទទួលតែ `order_id` រួចទៅទាញ `totalAmount` ផ្ទាល់ពី `order-service` ជានិច្ច។
2. **ហេតុអ្វីពេលត្រឡប់មកទំព័រ `/payment/result` មិនចាត់ទុកភ្លាមថា Paid?**
   - ព្រោះ User អាចវាយ URL `/payment/result` ដោយដៃបាន។ ការបញ្ជាក់ថា `PAID` ពិតប្រាកដត្រូវតែឆ្លងកាត់ **Stripe Webhook Signature (`stripe-signature`)** ឬ **Bakong MD5 Verification** នៅផ្នែក Backend ប៉ុណ្ណោះ។
3. **តើប្រព័ន្ធដោះស្រាយបញ្ហា Bakong 100 Requests/Day ដោយរបៀបណា?**
   - Website មិនហៅទៅ Bakong ផ្ទាល់ទេ (វា Poll តែ Database របស់យើង) ចំណែក Backend ប្រើ Exponential Backoff (15s → 30s → 60s... → 300s), រាប់ចំនួនប្រចាំថ្ងៃក្នុង `bakong_usage`, និងប្រើ `/v1/check_transaction_by_md5_list` ដើម្បីឆែកដល់ទៅ 50 QRs ក្នុងការហៅតែ ១ ដង។
