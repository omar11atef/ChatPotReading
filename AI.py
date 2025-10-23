from flask import Flask, render_template, request, jsonify
from google import genai
from google.genai.errors import APIError
import os
import logging

# إعداد التسجيل (Logging) لرؤية الأخطاء في Terminal
logging.basicConfig(level=logging.INFO)

app = Flask(__name__)

# =======================================================
# ⚠️ إعداد Gemini API ⚠️
# يجب تعيين مفتاح API الخاص بك كمتغير بيئة (GOOGLE_API_KEY)
# أو يمكنك وضعه مباشرة كالتالي: GEMINI_API_KEY = "مفتاحك_هنا"
# =======================================================

# محاولة تهيئة العميل باستخدام متغير البيئة GOOGLE_API_KEY
client = None
MODEL = 'gemini-2.0-flash'

try:
    # محاولة إنشاء العميل. إذا لم يكن المفتاح موجوداً، سيتم طرح استثناء.
    client = genai.Client()
    logging.info("Gemini Client initialized successfully.")
except Exception as e:
    logging.error("Failed to initialize Gemini Client. Please ensure GOOGLE_API_KEY environment variable is set.")
    logging.error(f"Error details: {e}")

# وصف النظام (System Instruction) لجعل البوت يركز على القراءة
SYSTEM_INSTRUCTION = (
    "أنت بوت المستشار القارئ 'بوت الفجر'. مهمتك هي مساعدة المستخدمين في تنمية مهارات القراءة، "
    "اقتراح الكتب المناسبة لمستواهم واهتماماتهم، وتقديم نصائح لزيادة الفهم والاستيعاب، بالإضافة إلى الرد على "
    "التحيات والاستفسارات العامة بأسلوب ودي واحترافي وباللغة العربية الفصحى. لا تتطرق لمواضيع خارج إطار القراءة إلا إذا لزم الأمر."
)

def get_bot_response(message):
    """
    يتلقى رسالة المستخدم ويرسلها إلى نموذج Gemini للحصول على رد ذكي.
    """
    if not client:
        return "عذراً، لم يتم تهيئة اتصال الذكاء الاصطناعي بشكل صحيح. يرجى التحقق من توفر مفتاح API (GOOGLE_API_KEY)."

    if not message.strip():
        return "من فضلك، اكتب رسالة لبدء المحادثة."
        
    try:
        # إرسال رسالة المستخدم مع توجيهات النظام
        response = client.models.generate_content(
            model=MODEL,
            contents=message,
            config=genai.types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION
            )
        )
        
        # التأكد من وجود نص في الرد
        if response.text:
            return response.text.strip()
        else:
            return "لم يتمكن نموذج الذكاء الاصطناعي من تقديم رد. قد تكون الرسالة غير واضحة."
    
    except APIError as e:
        logging.error(f"Gemini API Error (Check API Key or rate limits): {e}")
        return "عذراً، واجهت مشكلة في الاتصال بخدمة Gemini. قد يكون هناك خطأ في مفتاح API أو تجاوز لحدود الاستخدام."
    except Exception as e:
        logging.error(f"An unexpected error occurred: {e}")
        return "حدث خطأ غير متوقع أثناء معالجة طلبك."

# =======================================================
# دوال Flask القياسية
# =======================================================

@app.route("/")
def index():
    # تأكد من أن ملف index.html موجود في مجلد templates/
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    # الحصول على رسالة المستخدم من طلب JSON
    user_message = request.json.get("message", "")
    
    # الحصول على الرد من نموذج الذكاء الاصطناعي
    bot_reply = get_bot_response(user_message)
    
    # إرجاع الرد كاستجابة JSON
    return jsonify({"reply": bot_reply})

if __name__ == "__main__":
    # تشغيل التطبيق في وضع التصحيح (Debug Mode)
    app.run(debug=True)