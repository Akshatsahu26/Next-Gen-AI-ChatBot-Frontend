
import { MessageCircle } from 'lucide-react'
import { useState, useMemo, useRef, useEffect } from 'react'
import { chatWithAI } from '../../services/api'
import { getStoredUser, getToken } from '../../utils/authStorage'
import ChatWindow from './ChatWindow'
import { useTextToSpeech } from '../../hooks/useTextToSpeech'

const makeMessage = (role, text, action = null) => ({
  id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  role,
  text,
  action,
  createdAt: Date.now(),
})

const SMART_FALLBACK_MESSAGE = "I'm having a small issue, but I can still help. Please try again 😊"

const normalizeAssistantReply = (payload) => {
  try {
    if (!payload) {
      return SMART_FALLBACK_MESSAGE
    }

    // Check top-level reply/message first (chatWithAI already unwraps axios .data)
    const directReply =
      payload?.reply ||
      payload?.message ||
      payload?.text ||
      payload?.response

    if (directReply && String(directReply).trim() !== '') {
      return String(directReply).trim()
    }

    return SMART_FALLBACK_MESSAGE
  } catch (err) {
    console.error('normalizeAssistantReply error:', err)
    return SMART_FALLBACK_MESSAGE
  }
}

const withTimeout = (promise, ms) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms)
    promise
      .then((value) => {
        clearTimeout(timer)
        resolve(value)
      })
      .catch((error) => {
        clearTimeout(timer)
        reject(error)
      })
  })

function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const user = useMemo(() => getStoredUser(), [])
  const isMounted = useRef(true)
  const currentTaskRef = useRef(null)

  const { isSpeaking, speakText, stopSpeaking } = useTextToSpeech()

  const openChat = () => {
    setOpen(true)
  }

  const closeChat = () => {
    setOpen(false)
    setMessages([])
    setIsTyping(false)
    stopSpeaking()
    currentTaskRef.current = null // cancel ongoing processing
  }

// Cleanup on unmount
useEffect(() => {
  isMounted.current = true

  return () => {
    isMounted.current = false
    currentTaskRef.current = null
  }
}, [])

  useEffect(() => {
    console.log('MESSAGES STATE:', messages)
  }, [messages])

  const sendMessage = async (text) => {
    if (!String(text || '').trim()) return
    // Also stop if user sends a new message
    stopSpeaking()

    const taskId = Symbol()
    currentTaskRef.current = taskId

    const safeSetIsTyping = (value) => {
      if (isMounted.current && currentTaskRef.current === taskId) {
        setIsTyping(value)
      }
    }

    const userMessage = makeMessage('user', text)
    setMessages((prev) => [...prev, userMessage])
    safeSetIsTyping(true)

    try {
      console.log('Sending:', text)
      let response
      try {
        response = await withTimeout(
          chatWithAI({
            message: text,
            userId: user?._id,
          }),
          15000
        )
        console.log('✓ withTimeout completed successfully')
      } catch (timeoutError) {
        console.error('✗ withTimeout FAILED:', timeoutError)
        throw timeoutError
      }

      if (!isMounted.current || currentTaskRef.current !== taskId) {
        console.log('Early return: unmounted or task changed')
        return
      }

      console.log('CHAT RESPONSE TYPE:', typeof response)
      console.log('CHAT RESPONSE:', response)
      console.log('CHAT RESPONSE KEYS:', Object.keys(response || {}))

      // chatWithAI already returns response.data (the axios unwrapped payload),
      // so use it directly — don't re-unwrap .data (which is the business context field).
      const apiPayload = response
      const replyText = normalizeAssistantReply(apiPayload)
      console.log('NORMALIZED REPLY:', replyText)
      console.log('REPLY TEXT TO RENDER:', replyText)
      console.log('REPLY TEXT LENGTH:', replyText?.length)
      console.log('API PAYLOAD:', apiPayload)
      
  const responseAction = apiPayload?.action
  const shouldSpeak = Boolean(apiPayload?.speak)

      console.log('BEFORE APPEND - MESSAGES:', messages)
      setMessages((prev) => {
        const updated = [...prev, makeMessage('assistant', replyText, responseAction || null)]
        console.log('AFTER APPEND - MESSAGES:', updated)
        return updated
      })
      
      console.log('MESSAGES AFTER SETMESSAGES (state update scheduled):', messages)

      if (responseAction?.type === 'loan_result') {
        window.dispatchEvent(new Event('loan_updated'))
      }

      if (shouldSpeak) {
        speakText(replyText)
      }

      if (!isMounted.current || currentTaskRef.current !== taskId) return

      // ----------------------------------------------------
      // APP AGENT EXECUTION FLOW
      // ----------------------------------------------------
      const action = responseAction
      if (action && action.type !== 'none') {
        safeSetIsTyping(true) // show loader

        try {
          let actionReply = ''

          if (action.type === 'loan_apply') {
            const { executeAgentLoan } = await import('../../services/api')
            const result = await executeAgentLoan({ amount: Number(action.data.loanAmount), type: action.data.employment || 'Personal' })
            actionReply = `🏦 **Loan Update:** ${result.message}\nStatus: **${result.data.status}**`
          } else if (action.type === 'send_money') {
            const { executeAgentTransfer } = await import('../../services/api')
            const receiverIdRaw = action.data.receiver || action.data.receiverId || action.data.account_number
            const receiverId = String(receiverIdRaw || '').replace(/\D/g, '')
            const receiverName = action.data.receiverName || receiverId
            const amountRaw = String(action.data.amount || '').replace(/,/g, '')
            const transferAmount = Number(amountRaw.replace(/[^0-9.]/g, ''))
            const token = getToken()

            if (!token) {
              actionReply = '❌ Please log in before sending money.'
            } else if (!receiverId || Number.isNaN(transferAmount) || transferAmount <= 0) {
              actionReply = '❌ Transfer details missing. Please provide a valid account number and amount.'
            } else if (user?.accountNumber && receiverId === String(user.accountNumber)) {
              actionReply = '❌ You cannot transfer money to your own account. Please provide a different account number.'
            } else {
              // Ask for mock PIN from user using native prompt
              const pin = window.prompt(`Secure Payment Gateway\nYou are transferring money to ${receiverName}.\nEnter your 4-digit UPI PIN:`)

              if (pin) {
                // Generate and show OTP
                const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString()
                window.alert(`🔔 BankSeva Security Alert:\nYour OTP for transferring ₹${transferAmount} to Account ${receiverName} is: ${generatedOtp}\nDo not share this OTP with anyone.`)

                const enteredOtp = window.prompt('Enter the 4-digit OTP sent to your device:')

                if (enteredOtp === generatedOtp) {
                  const payload = { receiverId: String(receiverId), amount: Number(transferAmount), pin }
                  const result = await executeAgentTransfer(payload)
                  actionReply = `💸 **Transfer Complete!**\nAmount: ₹${result.data.amount || transferAmount}\nSent To: ${receiverName}\nTransaction ID: ${result.data.transactionId}\nNew Balance: **₹${result.data.newBalance}**`
                } else {
                  actionReply = '❌ Transaction cancelled. Incorrect OTP entered.'
                }
              } else {
                actionReply = '❌ Transaction cancelled. UPI PIN was not entered.'
              }
            }
          } else if (action.type === 'check_balance') {
            const { executeAgentBalance } = await import('../../services/api')
            let accountNumber = action.data.accountNumber || action.data.account_number

            if (!accountNumber) {
              accountNumber = window.prompt('Balance Check\nPlease enter your account number:')
            }

            if (accountNumber) {
              const result = await executeAgentBalance({ accountNumber: String(accountNumber).trim() })
              window.alert(`✅ Account ${result.data.accountNumber} balance is ₹${result.data.balance}`)
              actionReply = `💳 **Balance:** A/c ${result.data.accountNumber} has ₹${result.data.balance}.`
            } else {
              actionReply = '❌ Balance check cancelled. Account number was not entered.'
            }
          } else if (action.type === 'raise_complaint') {
            const { executeAgentComplaint } = await import('../../services/api')
            const result = await executeAgentComplaint({ description: `[${action.data.type}] ${action.data.description}` })
            actionReply = `🎫 **Complaint Registered**\nTicket ID: ${result.data.complaintId}\nStatus: ${result.data.status}`
          }

          if (actionReply) {
            safeSetIsTyping(true)
            await new Promise((resolve) => setTimeout(resolve, 1000))
            if (!isMounted.current || currentTaskRef.current !== taskId) return

            safeSetIsTyping(false)
            setMessages((prev) => [...prev, makeMessage('assistant', actionReply)])
            if (shouldSpeak) {
              speakText(actionReply)
            }
          }
        } catch (apiError) {
          const errorMessage = apiError?.response?.data?.message || apiError.message
          const validationDetails = Array.isArray(apiError?.response?.data?.errors)
            ? apiError.response.data.errors.map((err) => err.msg).join(', ')
            : ''
          const errText = `❌ Action failed: ${validationDetails || errorMessage}`
          safeSetIsTyping(false)
          setMessages((prev) => [...prev, makeMessage('assistant', errText)])
        }
      }
    } catch (error) {
      console.error('CHAT ERROR IN CATCH:', error)
      console.error('ERROR RESPONSE:', error?.response?.data)
      if (!isMounted.current || currentTaskRef.current !== taskId) return

      const errorReply =
        String(error?.response?.data?.message || error?.response?.data?.reply || '').trim() ||
        SMART_FALLBACK_MESSAGE

      setMessages((prev) => [...prev, makeMessage('assistant', errorReply)])
      speakText(errorReply)
    } finally {
      safeSetIsTyping(false)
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
