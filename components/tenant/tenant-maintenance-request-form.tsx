
"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters"),
    description: z.string().min(10, "Description must be at least 10 characters"),
    category: z.string().min(1, "Please select a category"),
    priority: z.enum(["low", "medium", "high", "emergency"]),
    property_id: z.string().min(1, "Property is required"),
})

interface TenantMaintenanceRequestFormProps {
    onSuccess: () => void
}

export function TenantMaintenanceRequestForm({ onSuccess }: TenantMaintenanceRequestFormProps) {
    const [loading, setLoading] = useState(false)
    const [properties, setProperties] = useState<any[]>([])
    const [rentalId, setRentalId] = useState<string | null>(null)

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            priority: "medium",
            category: "general",
        },
    })

    useEffect(() => {
        const fetchRentalInfo = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return

                // Fetch active rental to get property_id
                const { data: rentals } = await supabase
                    .from('rentals')
                    .select(`
                    id,
                    property_id,
                    property:properties (
                        id,
                        title,
                        address
                    )
                `)
                    .eq('tenant_id', user.id)
                    .eq('status', 'active')

                if (rentals && rentals.length > 0) {
                    const activeRental = rentals[0]
                    setRentalId(activeRental.id)

                    // For now assuming single active rental, but could handle multiple
                    const property = Array.isArray(activeRental.property) ? activeRental.property[0] : activeRental.property
                    setProperties([property])
                    form.setValue('property_id', property.id)
                }
            } catch (error) {
                console.error("Error fetching rental info:", error)
            }
        }
        fetchRentalInfo()
    }, [form])

    async function onSubmit(values: z.infer<typeof formSchema>) {
        if (!rentalId) {
            alert('No active rental found.')
            return
        }

        setLoading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                alert('You must be logged in')
                setLoading(false)
                return
            }

            const { error } = await supabase
                .from('maintenance_requests')
                .insert({
                    tenant_id: user?.id,
                    rental_id: rentalId,
                    property_id: values.property_id,
                    title: values.title,
                    description: values.description,
                    category: values.category,
                    priority: values.priority,
                    status: 'pending'
                })

            setLoading(false)

            if (error) {
                console.error('Error submitting request:', error)
                alert('Failed to submit request')
            } else {
                form.reset()
                onSuccess()
            }
        } catch (error) {
            console.error("Error submitting request:", error)
            setLoading(false)
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="property_id"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Property</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled={properties.length <= 1}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select property" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {properties.map(p => (
                                        <SelectItem key={p.id} value={p.id}>
                                            {p.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Issue Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. Leaking faucet" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Category</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="plumbing">Plumbing</SelectItem>
                                        <SelectItem value="electrical">Electrical</SelectItem>
                                        <SelectItem value="appliance">Appliance</SelectItem>
                                        <SelectItem value="structural">Structural</SelectItem>
                                        <SelectItem value="general">General</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="priority"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Priority</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select priority" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                        <SelectItem value="emergency">Emergency</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                                <Textarea
                                    placeholder="Describe the issue in detail..."
                                    className="resize-none"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* File upload placeholder */}
                <div className="space-y-2">
                    <FormLabel>Photos/Videos (Optional)</FormLabel>
                    <Input type="file" disabled className="cursor-not-allowed opacity-50" />
                    <FormDescription>Image upload coming soon.</FormDescription>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Request
                </Button>
            </form>
        </Form>
    )
}
