const chatForm = document.getElementById('chat-form');
const chatBox = document.getElementById('chat-box');
const messageInput = document.getElementById('message');
const fileInput = document.getElementById('file-input');
const filePreview = document.getElementById('file-preview');

let selectedFiles = [];

// 📎 عند اختيار ملفات
fileInput.addEventListener('change', () => {
    selectedFiles = Array.from(fileInput.files);
    updateFilePreview();
});

// ✅ عرض الملفات المختارة في الصندوق قبل الإرسال
function updateFilePreview() {
    if (selectedFiles.length === 0) {
        filePreview.style.display = "none";
        filePreview.innerHTML = "";
        return;
    }

    filePreview.style.display = "flex";
    filePreview.innerHTML = "";

    selectedFiles.forEach((file, index) => {
        const item = document.createElement('div');
        item.classList.add('file-item');

        if (file.type.startsWith('image/')) {
            const img = document.createElement('img');
            img.src = URL.createObjectURL(file);
            item.appendChild(img);
        } else {
            const icon = document.createElement('span');
            icon.textContent = "📄";
            item.appendChild(icon);
        }

        const name = document.createElement('span');
        name.textContent = file.name.length > 15 ? file.name.slice(0, 12) + "..." : file.name;
        item.appendChild(name);

        const remove = document.createElement('button');
        remove.classList.add('remove-btn');
        remove.textContent = "×";
        remove.onclick = () => {
            selectedFiles.splice(index, 1);
            updateFilePreview();
        };
        item.appendChild(remove);

        filePreview.appendChild(item);
    });
}
// 🖼️ تكبير الصور عند الضغط عليها
document.addEventListener('click', e => {
    if (e.target.classList.contains('chat-image')) {
        const overlay = document.getElementById('image-overlay') || (() => {
            const div = document.createElement('div');
            div.id = 'image-overlay';
            document.body.appendChild(div);
            return div;
        })();

        const img = e.target;
        img.classList.add('enlarged');
        overlay.style.display = 'block';

        overlay.onclick = () => {
            img.classList.remove('enlarged');
            overlay.style.display = 'none';
        };
    }
});



// 🚀 عند إرسال الرسالة
chatForm.addEventListener('submit', e => {
    e.preventDefault();
    sendMessage();
});

// دعم إرسال الرسالة بالـ Enter
messageInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// 🧠 إرسال الرسالة إلى الخادم
function sendMessage() {
    const message = messageInput.value.trim();
    if (message === "" && selectedFiles.length === 0) return;

    appendMessage(message || "📎 تم رفع ملفات", 'user', selectedFiles);
    messageInput.value = '';
    messageInput.style.height = "auto";

    const formData = new FormData();
    formData.append("message", message);
    selectedFiles.forEach(file => formData.append("file", file));

    const typingDiv = appendTypingIndicator();

    fetch('/chat', { method: 'POST', body: formData })
        .then(res => res.json())
        .then(data => {
            typingDiv.remove();
            const aiText = formatAIResponse(autoAddEmoji(data.reply));
            appendMessage(aiText, 'bot');
            selectedFiles = [];
            updateFilePreview();
        })
        .catch(() => {
            typingDiv.remove();
            appendMessage("حدث خطأ أثناء الإرسال ⚠️", "bot");
        });
}

// ✨ توسيع تلقائي لمربع الكتابة
messageInput.addEventListener('input', () => {
    messageInput.style.height = "auto";
    messageInput.style.height = messageInput.scrollHeight + "px";
});

// 💬 عرض رسالة في صندوق المحادثة
function appendMessage(text, sender, files = []) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', sender);

    if (sender === 'bot') {
        const aiIcon = document.createElement('div');
        aiIcon.classList.add('ai-avatar');
        aiIcon.textContent = "🤖";
        msgDiv.appendChild(aiIcon);
    }

    const textNode = document.createElement('div');
    textNode.classList.add('msg-text');
    textNode.innerHTML = text;
    msgDiv.appendChild(textNode);

    // لو فيه صور، نعرضها داخل المحادثة
    if (sender === 'user' && files && files.length > 0) {
        const imgContainer = document.createElement('div');
        imgContainer.classList.add('sent-images');
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const img = document.createElement('img');
                img.src = URL.createObjectURL(file);
                img.classList.add('chat-image');
                imgContainer.appendChild(img);
            }
        });
        msgDiv.appendChild(imgContainer);
    }

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// ⏳ مؤشر الكتابة (نقاط متحركة)
function appendTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.classList.add('message', 'bot');

    const aiIcon = document.createElement('div');
    aiIcon.classList.add('ai-avatar');
    aiIcon.textContent = "🤖";
    typingDiv.appendChild(aiIcon);

    const dots = document.createElement('div');
    dots.classList.add('typing-indicator');
    dots.innerHTML = '<span></span><span></span><span></span>';
    typingDiv.appendChild(dots);

    chatBox.appendChild(typingDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    return typingDiv;
}

/* ================================
   🎨 تنسيق رد AI بالعناوين والفقرات
   ================================ */
function formatAIResponse(text) {
    // تحويل العناوين الرئيسية والفقرية لتنسيق جذاب
    let formatted = text
        .replace(/^#+\s*(.*)/gm, "<h3>$1</h3>") // تحويل # العناوين
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") // نص غامق
        .replace(/\*(.*?)\*/g, "<em>$1</em>") // نص مائل
        .replace(/\n\s*-\s*(.*)/g, "<li>$1</li>") // عناصر قائمة
        .replace(/\n{2,}/g, "</p><p>") // فقرات
        .replace(/\n/g, "<br>"); // سطر جديد

    formatted = "<p>" + formatted + "</p>";
    return formatted;
}

/* ================================
   🤖 دالة الإيموجي الذكية التلقائية
   ================================ */
function autoAddEmoji(text) {
    const emojiMap = {
        "نجاح": "✅",
        "تحليل": "📊",
        "ملف": "📁",
        "صورة": "🖼️",
        "ذكاء": "🤖",
        "فكرة": "💡",
        "تعليم": "🎓",
        "تقرير": "🗒️",
        "خطأ": "⚠️",
        "تنبيه": "🔔",
        "نص": "📜",
        "إبداع": "✨",
        "كتاب": "📚",
        "سؤال": "❓",
        "معلومة": "ℹ️",
        "نتيجة": "📈",
        "اقتراح": "🧠",
        "قراءة": "📖",
        "عمل": "💼",
        "تجربة": "🧪",
        "خطة": "🗂️",
        "وقت": "⏰",
        "مستقبل": "🚀"
    };

    const sentences = text.split(/([.!؟])/).reduce((acc, part, i, arr) => {
        if (part.match(/[.!؟]/)) {
            acc[acc.length - 1] += part;
        } else if (part.trim() !== "") {
            acc.push(part.trim());
        }
        return acc;
    }, []);

    const withEmojis = sentences.map(sentence => {
        let chosenEmoji = "💬";
        for (let keyword in emojiMap) {
            if (sentence.includes(keyword)) {
                chosenEmoji = emojiMap[keyword];
                break;
            }
        }
        return sentence + " " + chosenEmoji;
    });

    return withEmojis.join(" ");
}


