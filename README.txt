مشروع: flask_chatbot_project
الوصف:
مشروع Flask بسيط يحتوي على بوت دردشة محلي. يمكن فتح الواجهة في المتصفح والتواصل مع البوت.
البنية:
flask_chatbot_project/
├─ AI.py
├─ README.txt
├─ templates/
│  └─ index.html
└─ static/
   ├─ style.css
   └─ static.js

خطوات التشغيل (Windows / Mac / Linux):
1. افتح Terminal أو CMD واذهب إلى مجلد المشروع:
   cd /mnt/data/flask_chatbot_project

2. (مستحسن) إنشاء وتفعيل بيئة افتراضية:
   - إنشاء:
     python -m venv venv
   - تفعيل (Windows):
     venv\Scripts\activate
   - تفعيل (Mac / Linux):
     source venv/bin/activate

3. تثبيت المتطلبات:
   pip install flask

4. تشغيل السيرفر:
   python AI.py

5. افتح المتصفح وادخل:
   http://127.0.0.1:5000

ملاحظات:
- إذا ظهر خطأ "Address already in use" جرب تغيير المنفذ داخل AI.py:
  app.run(debug=True, port=8000)
- لحفظ قائمة الحزم:
  pip freeze > requirements.txt
- إذا احتجت نسخة مضغوطة أخرى أو تعديل على الردود أو إضافة Routes (GET/POST)، قلّي وانا اعمّلك.

انتهى.
