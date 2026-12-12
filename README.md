# متجر المعصوم | Elmasom

متجر إلكتروني عربي/إنجليزي مبني باستخدام React وVite وSupabase، ومستضاف على Vercel.

## رابط المتجر
https://elmasom.vercel.app/

## التقنيات
- React 18 + Vite
- Supabase Auth وPostgres وStorage وEdge Functions
- Vercel Production Deployments

## إعداد التطوير
1. استخدم Node.js 20 أو أحدث.
2. انسخ `.env.example` إلى `.env.local`.
3. أضف متغيري البيئة:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (مفتاح publishable/anon فقط)
4. نفّذ `npm install` ثم `npm run dev`.

## البناء
`npm run build`

## النشر
المستودع مرتبط بمشروع Vercel؛ التغييرات على الفرع `main` تنشئ نشرًا إنتاجيًا تلقائيًا.

## ملاحظات أمنية
- لا تضع مفاتيح Supabase السرية أو service-role في متغيرات تبدأ بـ `VITE_` أو في كود المتصفح.
- إنشاء الطلبات يتم عبر Edge Function `create-order` ودالة قاعدة البيانات الذرية لحجز المخزون.
- إيصالات الدفع محفوظة في bucket خاص، ويجب مراجعتها وتأكيد الدفع من لوحة الإدارة فقط.
- بيانات الدفع ليست بوابة دفع آلية؛ لا يُعتبر الطلب مدفوعًا لمجرد رفع الإيصال.
- راجع إعداد CAPTCHA في Supabase قبل إعادة تفعيله؛ واجهة الدخول الحالية تحتاج تكامل CAPTCHA فعليًا.
