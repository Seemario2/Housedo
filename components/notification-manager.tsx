"use client"

import * as React from "react"
import { useEffect, useState, useCallback } from "react"
import { supabase } from "@/lib/supabase"
import { Notification, NotificationToast } from "./notification-toast"

export function NotificationManager() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [userId, setUserId] = useState<string | null>(null)

    const addNotification = useCallback((notif: Omit<Notification, 'id'>) => {
        const id = Math.random().toString(36).substring(7)
        setNotifications(prev => [...prev, { ...notif, id }])
    }, [])

    const removeNotification = useCallback((id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id))
    }, [])

    useEffect(() => {
        const initSubscriptions = async () => {
            let user
            try {
                const { data } = await supabase.auth.getUser()
                user = data.user
            } catch (error) {
                console.error("Error getting user for notifications:", error)
                return
            }

            if (!user) return
            setUserId(user.id)

            // 1. Subscribe to new messages
            const messageSub = supabase
                .channel('realtime_messages')
                .on(
                    'postgres_changes',
                    {
                        event: 'INSERT',
                        schema: 'public',
                        table: 'messages'
                    },
                    async (payload) => {
                        if (payload.new.sender_id === user.id) return

                        // Verify user is part of this conversation
                        const { data: conv } = await supabase
                            .from('conversations')
                            .select('id, tenant_id, landlord_id')
                            .eq('id', payload.new.conversation_id)
                            .single()

                        if (conv && (conv.tenant_id === user.id || conv.landlord_id === user.id)) {
                            addNotification({
                                title: "New Message",
                                description: payload.new.message,
                                type: 'message'
                            })
                        }
                    }
                )
                .subscribe()

            // 2. Maintenance Requests
            const maintenanceSub = supabase
                .channel('realtime_maintenance')
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'maintenance_requests'
                    },
                    async (payload) => {
                        if (payload.eventType === 'INSERT') {
                            // Notify landlord of new request
                            const { data: rental } = await supabase
                                .from('rentals')
                                .select('landlord_id, property:properties(title)')
                                .eq('id', payload.new.rental_id)
                                .single()

                            if (rental && (rental as any).landlord_id === user.id) {
                                addNotification({
                                    title: "New Maintenance Request",
                                    description: `New issue reported for ${(rental as any).property?.title || 'your property'}: ${payload.new.title}`,
                                    type: 'maintenance'
                                })
                            }
                        } else if (payload.eventType === 'UPDATE') {
                            // Notify tenant/landlord of status change
                            if (payload.old.status !== payload.new.status) {
                                const { data: req } = await supabase
                                    .from('maintenance_requests')
                                    .select('title, tenant_id, rental:rentals(landlord_id)')
                                    .eq('id', payload.new.id)
                                    .single()

                                const landlordId = (req as any)?.rental?.landlord_id
                                if (req && (req.tenant_id === user.id || landlordId === user.id)) {
                                    addNotification({
                                        title: "Maintenance Update",
                                        description: `"${req.title}" is now ${payload.new.status.replace('_', ' ')}`,
                                        type: 'maintenance'
                                    })
                                }
                            }
                        }
                    }
                )
                .subscribe()

            // 3. Rental Applications
            const rentalSub = supabase
                .channel('realtime_rentals')
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'rentals'
                    },
                    async (payload) => {
                        if (payload.eventType === 'INSERT') {
                            // Notify landlord of new application
                            if (payload.new.landlord_id === user.id) {
                                const { data: prop } = await supabase
                                    .from('properties')
                                    .select('title')
                                    .eq('id', payload.new.property_id)
                                    .single()

                                addNotification({
                                    title: "New Application",
                                    description: `A new application has been submitted for ${(prop as any)?.title || 'your property'}.`,
                                    type: 'system'
                                })
                            }
                        } else if (payload.eventType === 'UPDATE') {
                            // Notify tenant of status change (approve/reject)
                            if (payload.old.status !== payload.new.status && payload.new.tenant_id === user.id) {
                                const { data: prop } = await supabase
                                    .from('properties')
                                    .select('title')
                                    .eq('id', payload.new.property_id)
                                    .single()

                                addNotification({
                                    title: "Application Updated",
                                    description: `Your application for ${(prop as any)?.title || 'the property'} has been ${payload.new.status}.`,
                                    type: 'system'
                                })
                            }
                        }
                    }
                )
                .subscribe()

            return () => {
                supabase.removeChannel(messageSub)
                supabase.removeChannel(maintenanceSub)
                supabase.removeChannel(rentalSub)
            }
        }

        initSubscriptions()
    }, [addNotification])

    if (notifications.length === 0) return null

    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
            {notifications.map(notif => (
                <NotificationToast
                    key={notif.id}
                    notification={notif}
                    onClose={removeNotification}
                />
            ))}
        </div>
    )
}
