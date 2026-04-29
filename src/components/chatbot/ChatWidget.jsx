import { MessageCircle } from 'lucide-react'
import { useState, useMemo } from 'react'
import { chatWithAI } from '../../services/api'
import { getStoredUser, getToken } from '../../utils/authStorage'
import ChatWindow from './ChatWindow'
import { useTextToSpeech } from '../../hooks/useTextToSpeech'

const makeMessage = (role, text) => ({
  id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  role,
  text,
  createdAt: Date.now(),
})

const SMART_FALLBACK_MESSAGE = "I'm having a small issue, but I can still help. Please try again 😊"

const normalizeAssistantReply = (payload) => {
  const direct = payload?.reply || payload?.message || payload?.text
  const nested = payload?.data?.reply || payload?.data?.message || payload?.data?.text
  const resolved = String(direct || nested || '').trim()

  return resolved || SMART_FALLBACK_MESSAGE
}

function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const user = useMemo(() => getStoredUser(), [])

  const { isSpeaking, speakText, stopSpeaking } = useTextToSpeech()

  const openChat = () => {
    setOpen(true)
  }

  const closeChat = () => {
    setOpen(false)
    setMessages([])
    setIsTyping(false)
    stopSpeaking()
  }

  const sendMessage = async (text) => {
    // Also stop if user sends a new message
    stopSpeaking()

    const userMessage = makeMessage('user', text)
    setMessages((prev) => [...prev, userMessage])
    setIsTyping(true)

    try {
      const response = await chatWithAI({
        message: text,
        userId: user?._id,
      })

      const replyText = normalizeAssistantReply(response)
      setMessages((prev) => [...prev, makeMessage('assistant', replyText)])

      if (response?.speak) {
        speakText(replyText)
      }

      // ----------------------------------------------------
      // APP AGENT EXECUTION FLOW
      // ----------------------------------------------------
      const action = response?.action;
      if (action && action.type !== 'none') {
        setIsTyping(true); // show loader

        try {
          let actionReply = '';
          
          if (action.type === 'loan_apply') {
            const { executeAgentLoan } = await import('../../services/api');
            const result = await executeAgentLoan({ amount: Number(action.data.loanAmount), type: action.data.employment || 'Personal' });
            actionReply = `🏦 **Loan Update:** ${result.message}\nStatus: **${result.data.status}**`;
          } else if (action.type === 'send_money') {
            const { executeAgentTransfer } = await import('../../services/api');
            const receiverIdRaw = action.data.receiver || action.data.receiverId || action.data.account_number;
            const receiverId = String(receiverIdRaw || '').replace(/\D/g, '');
            const receiverName = action.data.receiverName || receiverId;
            const amountRaw = String(action.data.amount || '').replace(/,/g, '');
            const transferAmount = Number(amountRaw.replace(/[^0-9.]/g, ''));
            const token = getToken();

            if (!token) {
              actionReply = '❌ Please log in before sending money.';
            } else if (!receiverId || Number.isNaN(transferAmount) || transferAmount <= 0) {
              actionReply = '❌ Transfer details missing. Please provide a valid account number and amount.';
            } else if (user?.accountNumber && receiverId === String(user.accountNumber)) {
              actionReply = '❌ You cannot transfer money to your own account. Please provide a different account number.';
            } else {
              // Ask for mock PIN from user using native prompt
              const pin = window.prompt(`Secure Payment Gateway\nYou are transferring money to ${receiverName}.\nEnter your 4-digit UPI PIN:`);

              if (pin) {
                // Generate and show OTP
                const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
                window.alert(`🔔 BankSeva Security Alert:\nYour OTP for transferring ₹${transferAmount} to Account ${receiverName} is: ${generatedOtp}\nDo not share this OTP with anyone.`);

                const enteredOtp = window.prompt(`Enter the 4-digit OTP sent to your device:`);

                if (enteredOtp === generatedOtp) {
                  const payload = { receiverId: String(receiverId), amount: Number(transferAmount), pin };
                  const result = await executeAgentTransfer(payload);
                  actionReply = `💸 **Transfer Complete!**\nAmount: ₹${result.data.amount || transferAmount}\nSent To: ${receiverName}\nTransaction ID: ${result.data.transactionId}\nNew Balance: **₹${result.data.newBalance}**`;
                } else {
                  actionReply = "❌ Transaction cancelled. Incorrect OTP entered.";
                }
              } else {
                actionReply = "❌ Transaction cancelled. UPI PIN was not entered.";
              }
            }
          } else if (action.type === 'check_balance') {
            const { executeAgentBalance } = await import('../../services/api');
            let accountNumber = action.data.accountNumber || action.data.account_number;

            if (!accountNumber) {
              accountNumber = window.prompt('Balance Check\nPlease enter your account number:');
            }

            if (accountNumber) {
              const result = await executeAgentBalance({ accountNumber: String(accountNumber).trim() });
              window.alert(`✅ Account ${result.data.accountNumber} balance is ₹${result.data.balance}`);
              actionReply = `💳 **Balance:** A/c ${result.data.accountNumber} has ₹${result.data.balance}.`;
            } else {
              actionReply = '❌ Balance check cancelled. Account number was not entered.';
            }
          } else if (action.type === 'raise_complaint') {
            const { executeAgentComplaint } = await import('../../services/api');
            const result = await executeAgentComplaint({ description: `[${action.data.type}] ${action.data.description}` });
            actionReply = `🎫 **Complaint Registered**\nTicket ID: ${result.data.complaintId}\nStatus: ${result.data.status}`;
          }

          if (actionReply) {
            setMessages((prev) => [...prev, makeMessage('assistant', actionReply)]);
            if (response?.speak) speakText(actionReply);
          }
        } catch (apiError) {
          const errorMessage = apiError?.response?.data?.message || apiError.message;
          const validationDetails = Array.isArray(apiError?.response?.data?.errors)
            ? apiError.response.data.errors.map((err) => err.msg).join(', ')
            : '';
          const errText = `❌ Action failed: ${validationDetails || errorMessage}`;
          setMessages((prev) => [...prev, makeMessage('assistant', errText)]);
        }
      }
    } catch (error) {
      const errorReply =
        String(error?.response?.data?.message || error?.response?.data?.reply || '').trim() ||
        SMART_FALLBACK_MESSAGE

      setMessages((prev) => [...prev, makeMessage('assistant', errorReply)])
      speakText(errorReply)
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <>
      <ChatWindow
        open={open}
        onClose={closeChat}
        messages={messages}
        onSend={sendMessage}
        isTyping={isTyping}
        isSpeaking={isSpeaking}
        stopAudio={stopSpeaking}
        user={user}
      />

      <button
        type="button"
        onClick={openChat}
        aria-label="Open chatbot"
        className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-zinc-950 shadow-[0_10px_35px_rgba(16,185,129,0.45)] transition duration-300 hover:scale-105 hover:bg-emerald-400 sm:bottom-6 sm:right-6"
      >
        <MessageCircle className="h-6 w-6" />
      </button>
    </>
  )
}

export default ChatWidget
