const chatForm = document.getElementById('chat-form');
const chatBox = document.getElementById('chat-box');
const messageInput = document.getElementById('message');

// دالة لمعالجة إرسال الرسالة
function handleMessageSend(message) {
    if (message === "") return;

    // 1. عرض رسالة المستخدم (تظهر فوراً)
    appendMessage(message, 'user');
    
    // 2. تفريغ حقل الإدخال
    messageInput.value = '';

    // 3. إرسال الرسالة إلى الباك إند
    fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message })
    })
    .then(response => response.json())
    .then(data => {
        // 4. عرض رد البوت
        appendMessage(data.reply, 'bot');
    })
    .catch(error => {
        console.error('Error sending message:', error);
        appendMessage('حدث خطأ أثناء الاتصال بالخادم. تأكد أن الخادم يعمل.', 'bot');
    });
}

// عند الضغط على زر الإرسال
chatForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const message = messageInput.value.trim();
    handleMessageSend(message);
});

// عند الضغط على Enter داخل حقل الإدخال
messageInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const message = messageInput.value.trim();
        handleMessageSend(message);
    }
});

function appendMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', sender);
    msgDiv.textContent = text;
    chatBox.appendChild(msgDiv);

    // تمرير تلقائي للأسفل
    chatBox.scrollTop = chatBox.scrollHeight;
}
