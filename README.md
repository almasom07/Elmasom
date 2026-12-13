# Elmasom | متجر المعصوم

متجر عربي/إنجليزي مبني باستخدام React وVite وSupabase، ويُجهّز كتطبيق أصلي متعدد المنصات باستخدام Capacitor.

## القنوات
- الموقع الإلكتروني: https://elmasom.vercel.app/
- تطبيق Android: مشروع Capacitor أصلي (قيد الإعداد).
- تطبيق iOS: مشروع Capacitor أصلي (قيد الإعداد).

## البنية
يستخدم الموقع والتطبيق نفس واجهة React ونفس مشروع Supabase. لا توجد قاعدة بيانات منفصلة للتطبيق؛ المنتجات والأسعار والمخزون والحسابات والطلبات والمفضلة تبقى موحدة.

## التقنيات
- React 18 + Vite
- Supabase Auth وPostgres وStorage وEdge Functions
- Capacitor 8 لتشغيل التطبيق على Android وiOS
- Vercel لاستضافة الموقع الإلكتروني

## متطلبات التطوير
- Node.js 22 أو أحدث.
- Android Studio وAndroid SDK لبناء Android.
- macOS وXcode لبناء iOS.
- استخدم إصدار Node المدعوم من Capacitor 8.

## إعداد الويب
1. انسخ `.env.example` إلى `.env.local`.
2. أضف `VITE_SUPABASE_URL` و`VITE_SUPABASE_ANON_KEY` فقط.
3. نفّذ `npm install`.
4. نفّذ `npm run dev` للتطوير أو `npm run build` للبناء.

## إعداد التطبيق الأصلي
بعد تثبيت الاعتماديات:

```bash
npm run build
npx cap add android
npx cap add ios
npx cap sync
```

لفتح المشروع:
- Android: `npm run cap:open:android`
- iOS: `npm run cap:open:ios`

بعد أي تعديل على واجهة React، شغّل `npm run build:mobile` لمزامنة ملفات الويب مع مشروعي الهاتف.

## البناء الآلي
ملف GitHub Actions `.github/workflows/native-build.yml` يجهز مشاريع المنصات ويبني Android debug APK وiOS Simulator app كاختبارات أولية. ملفات البناء الناتجة تحفظ كـ workflow artifacts، ولا تمثل بعد ملفات إصدار المتاجر الموقعة.

## النشر على المتاجر
- Android: بناء AAB موقّع من Android Studio أو Gradle ثم رفعه إلى Google Play Console.
- iOS: أرشفة التطبيق وتوقيعه عبر Xcode ثم رفعه إلى App Store Connect.
- يلزم حساب مطوّر Google Play وحساب Apple Developer، وبيانات المتجر، وسياسة خصوصية، وصور المتجر، وأيقونات التطبيق، وإعدادات التوقيع.
- لا تُخزّن مفاتيح التوقيع أو كلمات المرور أو مفاتيح النشر داخل Git.

## ملاحظات أمنية وتشغيلية
- لا تضع مفاتيح Supabase السرية أو service-role في متغيرات تبدأ بـ `VITE_` أو في كود المتصفح.
- إنشاء الطلبات يتم عبر Edge Function `create-order` ودالة قاعدة البيانات الذرية لحجز المخزون.
- إيصالات الدفع محفوظة في bucket خاص، ويجب مراجعتها وتأكيد الدفع من لوحة الإدارة فقط.
- بيانات الدفع ليست بوابة دفع آلية؛ لا يُعتبر الطلب مدفوعاً لمجرد رفع الإيصال.
- التطبيق يستخدم اتصال HTTPS إلى المتجر وخدمات Supabase، ولا يضمّن أسرار الخادم.

## حالة المشروع
تمت إضافة طبقة Capacitor وإعدادات الهوية الأصلية كبداية. إنشاء مجلدي Android وiOS محلياً أو ضمن مسار البناء، إضافة الأيقونات النهائية، اختبار الأجهزة، إعداد التوقيع، ثم تجهيز ملفات النشر خطوات لاحقة قبل الإصدار العام.
