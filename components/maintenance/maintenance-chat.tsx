
"use client"

import { useState, useEffect, useRef } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send } from "lucide-react"

interface Message {
    id: string
    sender_id: string
    message: string
    created_at: string
    sender?: {
        full_name: string
        avatar_url?: string
    }
}

interface MaintenanceChatProps {
    requestId: string
    currentUserId: string
}

export function MaintenanceChat({ requestId, currentUserId }: MaintenanceChatProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState("")
    const [loading, setLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        // Fetch initial messages
        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('maintenance_messages')
                .select(`
                    *,
                    sender:profiles (
                        full_name,
                        avatar_url
                    )
                `)
                .eq('request_id', requestId)
                .order('created_at', { ascending: true })

            if (error) console.error('Error fetching messages:', error)
            else setMessages(data || [])
        }

        fetchMessages()

        // Subscribe to new messages
        const channel = supabase
            .channel(`maintenance_chat:${requestId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'maintenance_messages',
                filter: `request_id=eq.${requestId}`
            }, async (payload) => {
                // Fetch sender details for the new message
                const { data } = await supabase
                    .from('profiles')
                    .select('full_name, avatar_url')
                    .eq('id', payload.new.sender_id)
                    .single()

                const newMsg = {
                    ...payload.new,
                    sender: data
                } as Message

                setMessages(prev => [...prev, newMsg])
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [requestId])

    useEffect(() => {
        // Scroll to bottom
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async () => {
        if (!newMessage.trim()) return

        setLoading(true)
        const { error } = await supabase
            .from('maintenance_messages')
            .insert({
                request_id: requestId,
                sender_id: currentUserId,
                message: newMessage.trim()
            })

        if (error) {
            console.error('Error sending message:', error)
        } else {
            setNewMessage("")
        }
        setLoading(false)
    }

    return (
        <Card className="h-[600px] flex flex-col">
            <CardHeader>
                <CardTitle>Conversation</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-4">
                <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
                    <div className="space-y-4">
                        {messages.map((msg) => {
                            const isMe = msg.sender_id === currentUserId
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                                >
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={msg.sender?.avatar_url} />
                                        <AvatarFallback>{msg.sender?.full_name?.[0]}</AvatarFallback>
                                    </Avatar>
                                    <div
                                        className={`rounded-lg p-3 max-w-[80%] ${isMe
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted'
                                            }`}
                                    >
                                        <div className="text-sm font-semibold mb-1">
                                            {msg.sender?.full_name}
                                        </div>
                                        <div className="text-sm">{msg.message}</div>
                                        <div className="text-xs opacity-70 mt-1">
                                            {new Date(msg.created_at).toLocaleTimeString()}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </ScrollArea>
                <div className="mt-4 flex gap-2">
                    <Input
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <Button onClick={handleSend} disabled={loading || !newMessage.trim()}>
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
