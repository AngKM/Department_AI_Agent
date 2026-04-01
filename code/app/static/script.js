document.addEventListener("DOMContentLoaded", () => {
    const chatContainer = document.getElementById("chat-container");
    const chatInput = document.getElementById("chat-input");

    // Helper: Scroll to bottom
    const scrollToBottom = () => {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    };

    // Helper: Escape HTML
    const escapeHTML = (str) => {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    };

    // Add user message to UI
    const addUserMessageElement = (text) => {
        const div = document.createElement("div");
        div.className = "message-wrapper row-user";
        div.innerHTML = `
            <div class="avatar user-avatar">
               <!-- Simple cat emoji to match the screenshot avatar style -->
               <div class="avatar-img-placeholder" style="background:#ddd; color:#fff; font-size: 28px; line-height:45px;">😿</div>
            </div>
            <div class="message-content" style="align-items: flex-end;">
                <div class="sender-name">STUDENT</div>
                <div class="message-bubble bot-bubble" style="border-radius: 12px; border-top-right-radius: 0;">
                    ${escapeHTML(text)}
                </div>
            </div>
        `;
        chatContainer.appendChild(div);
        scrollToBottom();
    };

    // Add bot loading mechanism
    const addBotLoadingElement = () => {
        const div = document.createElement("div");
        div.className = "message-wrapper row-bot loading-msg";
        div.innerHTML = `
            <div class="avatar bot-avatar">
               <div class="avatar-img-placeholder ro-bot-placeholder">🤖</div>
               <div class="avatar-badge">RAISA</div>
            </div>
            <div class="message-content">
                <div class="sender-name">RAISA</div>
                <div class="message-bubble bot-bubble">
                    <div class="typing-dots">
                        <div></div><div></div><div></div>
                    </div>
                </div>
            </div>
        `;
        chatContainer.appendChild(div);
        scrollToBottom();
        return div;
    };

    // Add bot response to UI
    const replaceBotLoadingElement = (loadingEl, text) => {
        loadingEl.classList.remove("loading-msg");
        // format newlines naturally
        const formattedText = escapeHTML(text).replace(/\n/g, '<br>');
        
        loadingEl.innerHTML = `
            <div class="avatar bot-avatar">
               <div class="avatar-img-placeholder ro-bot-placeholder">🤖</div>
               <div class="avatar-badge">RAISA</div>
            </div>
            <div class="message-content">
                <div class="sender-name">RAISA</div>
                <div class="message-bubble bot-bubble">
                    ${formattedText}
                </div>
            </div>
        `;
        scrollToBottom();
    };

    // Form submission logic
    const handleSend = async () => {
        const text = chatInput.value.trim();
        if(!text) return;
        
        chatInput.value = "";
        addUserMessageElement(text);
        
        // Show loading indicator
        const loadingEl = addBotLoadingElement();

        // Call backend API
        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query: text })
            });
            const data = await response.json();
            
            replaceBotLoadingElement(loadingEl, data.response || "No response generated.");
        } catch(e) {
            console.error(e);
            replaceBotLoadingElement(loadingEl, "Network Error: Could not reach the server.");
        }
    };

    // Listen to Enter key
    chatInput.addEventListener("keydown", (e) => {
        if(e.key === "Enter") {
            handleSend();
        }
    });

    // Let the hamburger menu be functional as a UI gimmick
    document.querySelector(".menu-btn").addEventListener("click", () => {
        alert("Main Menu clicked!");
    });
});
