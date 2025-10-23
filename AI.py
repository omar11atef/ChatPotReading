from flask import Flask, render_template, request, jsonify
from PIL import Image
import io
import base64
import logging

from google import genai
from google.genai.types import Part, GenerateContentConfig
from google.genai.errors import APIError

# إعداد التسجيل لرؤية الأخطاء
logging.basicConfig(level=logging.INFO)

app = Flask(__name__)

# ==================== إعداد مفتاح Gemini ====================
MODEL = "gemini-2.0-flash"

try:
    client = genai.Client()
    logging.info("✅ Gemini Client initialized successfully.")
except Exception as e:
    logging.error("❌ Failed to initialize Gemini Client. Ensure GOOGLE_API_KEY is set.")
    client = None

# ==================== تهيئة النظام ====================
SYSTEM_INSTRUCTION = (
    "أنت بوت المستشار القارئ 'بوت الفجر'. "
    "مهمتك هي تحليل النصوص والملفات المرفوعة (صور، PDF، مستندات...) "
    "واقتراح محتوى أو تحليلات مفيدة بلغة عربية فصحى وواضحة. "
    "قسّم الرد إلى عناوين رئيسية وتحتها تفاصيل مع رموز تعبيرية مناسبة 😊📘📊🧠."
)

# ==================== دالة تحليل الصور محلياً ====================
def analyze_image_locally(image_file, index):
    """تحليل مبدئي للصورة محلياً قبل إرسالها للذكاء الاصطناعي."""
    try:
        img = Image.open(image_file)
        width, height = img.size
        mode = img.mode
        return f"📷 **تحليل أولي للصورة رقم {index + 1}:**\n- الأبعاد: {width}x{height}px\n- نمط الألوان: {mode}"
    except Exception as e:
        return f"⚠️ لم يتم تحليل الصورة رقم {index + 1}: {str(e)}"


# ==================== وظيفة الرد ====================
def get_bot_response(message, files):
    """الرد من Gemini AI مع دعم الصور والملفات."""
    if not client:
        return "⚠️ لم يتم تهيئة اتصال الذكاء الاصطناعي. تأكد من إعداد GOOGLE_API_KEY."

    if not message.strip() and not files:
        return "📩 أرسل رسالة أو ملفًا للتحليل."

    try:
        parts = []
        response_parts = []

        # تحليل النصوص
        if message:
            parts.append(message)

        # تحليل الصور أو الملفات
        for i, file in enumerate(files):
            if file and file.filename:
                try:
                    file_bytes = file.read()
                    if file.mimetype.startswith("image/"):
                        local_info = analyze_image_locally(io.BytesIO(file_bytes), i)
                        response_parts.append(local_info)
                    parts.append(Part.from_bytes(data=file_bytes, mime_type=file.mimetype))
                except Exception as e:
                    logging.error(f"Error reading file {file.filename}: {e}")
                    response_parts.append(f"⚠️ تعذر قراءة الملف رقم {i + 1}: {e}")

        # استدعاء Gemini
        response = client.models.generate_content(
            model=MODEL,
            contents=parts,
            config=GenerateContentConfig(system_instruction=SYSTEM_INSTRUCTION),
        )

        ai_text = response.text.strip() if hasattr(response, "text") and response.text else "🤖 لم أتمكن من تحليل المحتوى."

        # دمج التحليل المحلي مع الذكاء الاصطناعي
        final_reply = "\n\n".join(response_parts + [ai_text])
        return final_reply

    except APIError as e:
        logging.error(f"Gemini API Error: {e}")
        return "⚠️ حدث خطأ أثناء الاتصال بخدمة Gemini. تحقق من مفتاح API."
    except Exception as e:
        logging.error(f"Unexpected Error: {e}")
        return f"⚠️ حدث خطأ غير متوقع: {str(e)}"


# ==================== Flask Routes ====================
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    message = request.form.get("message", "")
    files = request.files.getlist("file")

    reply = get_bot_response(message, files)
    return jsonify({"reply": reply})


if __name__ == "__main__":
    app.run(debug=True)
