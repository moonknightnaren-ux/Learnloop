class LearnLoopChatbot {
  constructor() {
    this.widget = document.getElementById('chatbot-widget');
    this.toggleBtn = document.getElementById('chatbot-toggle');
    this.messagesContainer = document.getElementById('chatbot-messages');
    this.inputField = document.getElementById('chatbot-input');
    this.sendBtn = document.getElementById('chatbot-send');
    this.closeBtn = document.querySelector('.chatbot-close');
    
    this.isOpen = false;
    this.currentMode = null;
    
    this.init();
  }

  init() {
    if (this.toggleBtn) {
      this.toggleBtn.addEventListener('click', () => this.toggleChatbot());
    }
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.closeChatbot());
    }
    if (this.sendBtn) {
      this.sendBtn.addEventListener('click', () => this.handleUserMessage());
    }
    if (this.inputField) {
      this.inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.handleUserMessage();
      });
    }

    // Handle quick option buttons
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('quick-btn')) {
        this.handleQuickOption(e.target.dataset.action);
      }
    });
  }

  toggleChatbot() {
    if (this.isOpen) {
      this.closeChatbot();
    } else {
      this.openChatbot();
    }
  }

  openChatbot() {
    this.widget.classList.add('active');
    this.toggleBtn.classList.add('hidden');
    this.isOpen = true;
    if (this.inputField) this.inputField.focus();
  }

  closeChatbot() {
    this.widget.classList.remove('active');
    this.toggleBtn.classList.remove('hidden');
    this.isOpen = false;
  }

  handleQuickOption(action) {
    if (action === 'help') {
      this.currentMode = 'help';
      this.clearMessages();
      this.addBotMessage('📚 **How can we help?**\n\nSelect a topic:');
      this.addQuickOptions([
        { label: '❓ Courses & Enrollment', action: 'help-courses' },
        { label: '💳 Payment Issues', action: 'help-payment' },
        { label: '👤 Account & Profile', action: 'help-account' },
        { label: '⬅️ Back', action: 'back' }
      ]);
    } else if (action === 'feedback') {
      this.currentMode = 'feedback';
      this.clearMessages();
      this.addBotMessage('💬 We\'d love to hear your feedback!\n\nWhat would you like to share?');
      this.addQuickOptions([
        { label: '😊 Great Experience', action: 'feedback-positive' },
        { label: '😕 Need Improvement', action: 'feedback-negative' },
        { label: '💡 Feature Request', action: 'feedback-feature' },
        { label: '⬅️ Back', action: 'back' }
      ]);
    } else if (action === 'help-courses') {
      this.addBotMessage('**📚 Courses & Enrollment**\n\n• Courses range from ₹7,387 to ₹14,857\n• Each course includes lifetime access\n• Click "Enroll" on any course to get started\n• You\'ll need to sign in to your LearnLoop account\n\nHave more questions?');
    } else if (action === 'help-payment') {
      this.addBotMessage('**💳 Payment Issues**\n\n• We accept all major credit/debit cards\n• Payment is secure and encrypted\n• GST (18%) is included in the final price\n• Money-back guarantee within 14 days\n\nStill having issues? Contact us at learnloop@gmail.com');
    } else if (action === 'help-account') {
      this.addBotMessage('**👤 Account & Profile**\n\n• Click "Sign in" to access your account\n• You can update your profile anytime\n• Your enrollment history is saved\n• Contact support for account recovery');
    } else if (action === 'feedback-positive') {
      this.addBotMessage('😊 **Thank you so much!** Your positive feedback motivates us to keep improving LearnLoop!');
      this.promptFeedbackDetails();
    } else if (action === 'feedback-negative') {
      this.addBotMessage('😕 **We\'re sorry to hear that.** We\'d like to improve. Please tell us what went wrong:');
      this.promptFeedbackDetails();
    } else if (action === 'feedback-feature') {
      this.addBotMessage('💡 **Great idea!** What feature would you like us to add?');
      this.promptFeedbackDetails();
    } else if (action === 'back') {
      this.currentMode = null;
      this.clearMessages();
      this.addBotMessage('👋 How can I help you today?');
      this.addQuickOptions([
        { label: '📚 Get Help', action: 'help' },
        { label: '💬 Feedback', action: 'feedback' }
      ]);
    }
  }

  addBotMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.innerHTML = `<p>${this.formatMessage(text)}</p>`;
    this.messagesContainer.appendChild(messageDiv);
    this.scrollToBottom();
  }

  addUserMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `<p>${text}</p>`;
    this.messagesContainer.appendChild(messageDiv);
    this.scrollToBottom();
  }

  addQuickOptions(options) {
    const optionsDiv = document.createElement('div');
    optionsDiv.className = 'quick-options';
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'quick-btn';
      btn.textContent = opt.label;
      btn.dataset.action = opt.action;
      optionsDiv.appendChild(btn);
    });
    this.messagesContainer.lastChild.appendChild(optionsDiv);
    this.scrollToBottom();
  }

  promptFeedbackDetails() {
    this.addQuickOptions([
      { label: '✉️ Email me back', action: 'feedback-email' },
      { label: '⬅️ Back', action: 'back' }
    ]);
  }

  handleUserMessage() {
    const text = this.inputField.value.trim();
    if (!text) return;

    this.addUserMessage(text);
    this.inputField.value = '';

    // Store feedback if in feedback mode
    if (this.currentMode === 'feedback') {
      this.storeFeedback(text);
      this.addBotMessage('✅ **Thank you!** Your feedback has been recorded. We really appreciate it!');
      this.addQuickOptions([
        { label: '📚 Get Help', action: 'help' },
        { label: '💬 More Feedback', action: 'feedback' },
        { label: '⬅️ Back', action: 'back' }
      ]);
    } else {
      // General help mode
      this.addBotMessage('Thanks for your message! Our team will review your inquiry. Is there anything else I can help with?');
      this.addQuickOptions([
        { label: '📚 Get Help', action: 'help' },
        { label: '💬 Feedback', action: 'feedback' }
      ]);
    }
  }

  formatMessage(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  clearMessages() {
    this.messagesContainer.innerHTML = '';
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  storeFeedback(feedback) {
    const feedbackData = {
      message: feedback,
      timestamp: new Date().toISOString(),
      page: window.location.pathname,
      userEmail: this.getUserEmail()
    };

    const allFeedback = JSON.parse(localStorage.getItem('learnloop_feedback') || '[]');
    allFeedback.push(feedbackData);
    localStorage.setItem('learnloop_feedback', JSON.stringify(allFeedback));
  }

  getUserEmail() {
    const current = JSON.parse(localStorage.getItem('learnloop_current') || 'null');
    return current ? current.email : 'anonymous';
  }
}

// Initialize chatbot when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const chatbot = new LearnLoopChatbot();
  chatbot.openChatbot();
});
