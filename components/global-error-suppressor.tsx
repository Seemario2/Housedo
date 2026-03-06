"use client"

import { useEffect } from "react"

export function GlobalErrorSuppressor() {
    useEffect(() => {
        if (typeof window === 'undefined') return

        const isAbortError = (msg: any) => {
            const abortRegex = /signal is aborted|aborterror|fetch is aborted|aborted without reason/i

            if (typeof msg === 'string') return abortRegex.test(msg)
            if (msg && typeof msg === 'object') {
                if (msg.name === 'AbortError') return true;
                if (typeof msg.message === 'string' && abortRegex.test(msg.message)) return true;
                if (msg.error && isAbortError(msg.error)) return true;
                try {
                    return abortRegex.test(JSON.stringify(msg))
                } catch {
                    return false
                }
            }
            return false
        }

        // 1. Suppress console.error
        const originalError = console.error
        console.error = (...args) => {
            if (args.some(arg => isAbortError(arg))) return
            originalError.apply(console, args)
        }

        // 2. Suppress unhandledrejection
        const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
            if (isAbortError(event.reason)) {
                event.preventDefault()
            }
        }
        window.addEventListener('unhandledrejection', handleUnhandledRejection)

        // 3. Suppress window.onerror (Next.js error overlay)
        const originalOnError = window.onerror
        window.onerror = (message, source, lineno, colno, error) => {
            // Check both message string and error object
            if (isAbortError(message) || (error && isAbortError(error))) {
                return true // Prevents default handler (and overlay)
            }
            if (originalOnError) {
                return originalOnError(message, source, lineno, colno, error)
            }
            return false
        }

        return () => {
            // Cleanup on unmount (though this component should stay mounted)
            console.error = originalError
            window.removeEventListener('unhandledrejection', handleUnhandledRejection)
            window.onerror = originalOnError
        }
    }, [])

    return null
}
