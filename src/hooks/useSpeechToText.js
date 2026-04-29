import { useEffect, useRef, useState } from 'react'

export function useSpeechToText({ onResult }) {
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState(null)
  const recognitionRef = useRef(null)
  const onResultRef = useRef(onResult)

  // Keep a fresh reference to onResult so we don't need to add it to useEffect deps and cause infinite re-renders
  useEffect(() => {
    onResultRef.current = onResult
  }, [onResult])

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setError('Browser not supported')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    let finalTranscript = ''

    recognition.onstart = () => {
      setIsListening(true)
      setError(null)
    }

    recognition.onerror = (event) => {
      setIsListening(false)
      setError(event.error === 'not-allowed' ? 'Mic permission denied' : event.error)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.onresult = (event) => {
      let interimTranscript = ''
      let newFinal = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          newFinal += transcript
        } else {
          interimTranscript += transcript
        }
      }
      
      if (newFinal && onResultRef.current) {
        onResultRef.current(newFinal.trim())
      }
    }

    recognitionRef.current = recognition

    return () => {
      recognition.stop()
    }
  }, []) // Empty dependency array allows recognition to persist correctly without stopping itself

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start()
      } catch (err) {
        console.error('Speech recognition error:', err)
      }
    }
  }

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
  }

  return { isListening, startListening, stopListening, error }
}
