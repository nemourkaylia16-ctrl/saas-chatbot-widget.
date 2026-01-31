(function() {
    // قراءة إعدادات العميل من data-* attributes
    const scriptTag = document.currentScript;
    const clientId = scriptTag.dataset.clientId;
    const language = scriptTag.dataset.language || 'en';
    const theme = scriptTag.dataset.theme || 'light';
    const domain = scriptTag.dataset.domain || 'general';
    const webhookUrl = "https://marouass.app.n8n.cloud/webhook/your-chat-webhook"; // غيّر هذا

    // إنشاء عنصر الدردشة
    const chatContainer = document.createElement('div');
    chatContainer.id = 'n8n-chat-widget';
    chatContainer.style.position = 'fixed';
    chatContainer.style.bottom = '20px';
    chatContainer.style.right = '20px';
    chatContainer.style.width = '350px';
    chatContainer.style.maxWidth = '90%';
    chatContainer.style.height = '450px';
    chatContainer.style.backgroundColor = theme === 'dark' ? '#222' : '#fff';
    chatContainer.style.border = '1px solid #ccc';
    chatContainer.style.borderRadius = '10px';
    chatContainer.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    chatContainer.style.zIndex = '9999';
    chatContainer.style.display = 'flex';
    chatContainer.style.flexDirection = 'column';
    chatContainer.style.fontFamily = 'Arial, sans-serif';
    document.body.appendChild(chatContainer);

    // صندوق الرسائل
    const messagesContainer = document.createElement('div');
    messagesContainer.style.flex = '1';
    messagesContainer.style.padding = '10px';
    messagesContainer.style.overflowY = 'auto';
    chatContainer.appendChild(messagesContainer);

    // صندوق الإدخال
    const inputContainer = document.createElement('div');
    inputContainer.style.display = 'flex';
    inputContainer.style.borderTop = '1px solid #ccc';
    chatContainer.appendChild(inputContainer);

    const inputField = document.createElement('input');
    inputField.type = 'text';
    inputField.placeholder = language === 'ar' ? 'اكتب رسالتك...' : 'Type your message...';
    inputField.style.flex = '1';
    inputField.style.border = 'none';
    inputField.style.padding = '10px';
    inputContainer.appendChild(inputField);

    const sendBtn = document.createElement('button');
    sendBtn.innerText = language === 'ar' ? 'إرسال' : 'Send';
    sendBtn.style.border = 'none';
    sendBtn.style.padding = '10px 15px';
    sendBtn.style.cursor = 'pointer';
    inputContainer.appendChild(sendBtn);

    // وظيفة لإضافة رسالة للواجهة
    function addMessage(text, sender='user') {
        const msg = document.createElement('div');
        msg.style.marginBottom = '8px';
        msg.style.textAlign = sender === 'user' ? 'right' : 'left';
        msg.style.color = sender === 'user' ? '#000' : theme === 'dark' ? '#fff' : '#222';
        msg.innerText = text;
        messagesContainer.appendChild(msg);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // تخزين الرسائل مؤقتًا (يمكنك ربط Google Sheets لاحقًا)
    const sessionKey = `chat_${clientId}`;
    let chatSession = JSON.parse(localStorage.getItem(sessionKey)) || [];
    chatSession.forEach(msg => addMessage(msg.text, msg.sender));

    function saveMessage(text, sender) {
        chatSession.push({ text, sender });
        localStorage.setItem(sessionKey, JSON.stringify(chatSession));
    }

    // إرسال الرسالة إلى Webhook
    function sendMessage(message) {
        addMessage(message, 'user');
        saveMessage(message, 'user');

        fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: message,
                client_id: clientId,
                language: language,
                theme: theme,
                domain: domain
            })
        })
        .then(res => res.json())
        .then(data => {
            if(data.reply){
                addMessage(data.reply, 'bot');
                saveMessage(data.reply, 'bot');
            } else {
                const fallback = language === 'ar' ? "عذرًا، لم يصل الرد بعد." : "Sorry, no reply yet.";
                addMessage(fallback, 'bot');
                saveMessage(fallback, 'bot');
            }
        })
        .catch(err => {
            console.error(err);
            const errorMsg = language === 'ar' ? "حدث خطأ أثناء الإرسال." : "Error sending message.";
            addMessage(errorMsg, 'bot');
            saveMessage(errorMsg, 'bot');
        });
    }

    // حدث الضغط على زر الإرسال
    sendBtn.addEventListener('click', () => {
        const text = inputField.value.trim();
        if(text) {
            sendMessage(text);
            inputField.value = '';
        }
    });

    // إرسال عند الضغط على Enter
    inputField.addEventListener('keydown', (e) => {
        if(e.key === 'Enter'){
            sendBtn.click();
        }
    });

})();
