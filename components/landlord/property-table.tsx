"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { PropertyEditForm } from "./property-edit-form"
import { Property } from "@/types"

interface PropertyWithDetails extends Property {
    rentals: {
        id: string
        tenant_id: string
        status: string
        tenant: {
            name: string
        }
    }[]
}

interface PropertyTableProps {
    landlordId: string
}

export function PropertyTable({ landlordId }: PropertyTableProps) {
    const [properties, setProperties] = useState<PropertyWithDetails[]>([])
    const [loading, setLoading] = useState(true)
    const [editingProperty, setEditingProperty] = useState<Property | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [totalCount, setTotalCount] = useState(0)
    const [statusFilter, setStatusFilter] = useState("all")

    useEffect(() => {
        const controller = new AbortController()
        if (landlordId) {
            fetchProperties(controller.signal)

            const channel = supabase
                .channel('property-table-changes')
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'properties',
                        filter: `landlord_id=eq.${landlordId}`,
                    },
                    (payload) => {
                        fetchProperties(controller.signal)
                    }
                )
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'rentals',
                    },
                    (payload) => {
                        fetchProperties(controller.signal)
                    }
                )
                .subscribe()

            return () => {
                controller.abort()
                supabase.removeChannel(channel)
            }
        }
    }, [landlordId, page, pageSize, statusFilter])

    const fetchProperties = async (signal?: AbortSignal) => {
        setLoading(true)

        try {
            let query = supabase
                .from('properties')
                .select(`
                    *,
                    rentals (
                        id,
                        tenant_id,
                        status,
                        tenant:profiles!rentals_tenant_id_fkey (
                            name
                        )
                    )
                `, { count: 'exact' })
                .eq('landlord_id', landlordId)
                .order('created_at', { ascending: false })

            if (statusFilter !== 'all') {
                query = query.eq('status', statusFilter)
            }

            const from = (page - 1) * pageSize
            const to = from + pageSize - 1
            query = query.range(from, to)

            if (signal) {
                query = query.abortSignal(signal)
            }

            const { data, count, error } = await query

            if (error) {
                if (!signal?.aborted) {
                    console.error('Error fetching properties object:', error)
                    console.error('Error fetching properties JSON:', JSON.stringify(error, null, 2))
                }
            } else if (!signal?.aborted) {
                setProperties(data as any)
                if (count !== null) setTotalCount(count)
            }
        } catch (error) {
            if (!signal?.aborted) {
                console.error('Error in fetchProperties:', error)
            }
        } finally {
            if (!signal?.aborted) {
                setLoading(false)
            }
        }
    }

    const handleEditSuccess = () => {
        setIsDialogOpen(false)
        setEditingProperty(null)
        fetchProperties()
    }

    if (loading && properties.length === 0) {
        return (
            <Card>
                <CardHeader><CardTitle>Your Properties</CardTitle></CardHeader>
                <CardContent>Loading properties...</CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>Your Properties</CardTitle>
                <div className="flex items-center space-x-2 text-sm">
                    <span className="text-muted-foreground">Status:</span>
                    <select
                        className="bg-transparent border rounded-md p-1.5 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value)
                            setPage(1)
                        }}
                    >
                        <option value="all">All Properties</option>
                        <option value="available">Available</option>
                        <option value="rented">Rented</option>
                        <option value="maintenance">Maintenance</option>
                    </select>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Title</TableHead>
                            <TableHead>City</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Tenant</TableHead>
                            <TableHead>Tenant Status</TableHead>
                            <TableHead>Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {properties.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center">No properties found.</TableCell>
                            </TableRow>
                        ) : (
                            properties.map((prop) => {
                                const activeRental = prop.rentals?.find(r => r.status === 'approved' || r.status === 'active') || prop.rentals?.[0];

                                return (
                                    <TableRow key={prop.id}>
                                        <TableCell className="font-medium">{prop.title}</TableCell>
                                        <TableCell>{prop.city}</TableCell>
                                        <TableCell>
                                            <Badge variant={prop.status === 'available' ? 'default' : prop.status === 'rented' ? 'secondary' : 'outline'}>
                                                {prop.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {activeRental?.tenant?.name || '-'}
                                        </TableCell>
                                        <TableCell>
                                            {activeRental ? (
                                                <Badge variant={activeRental.status === 'approved' || activeRental.status === 'active' ? 'default' : 'outline'}>
                                                    {activeRental.status}
                                                </Badge>
                                            ) : '-'}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex space-x-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <a href={`/properties/${prop.id}`}>View</a>
                                                </Button>
                                                <Button
                                                    variant="default"
                                                    size="sm"
                                                    onClick={() => {
                                                        setEditingProperty(prop)
                                                        setIsDialogOpen(true)
                                                    }}
                                                >
                                                    Edit
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )
                            })
                        )}
                    </TableBody>
                </Table>

                {/* Pagination Controls */}
                <div className="flex items-center justify-between mt-6">
                    <div className="text-sm text-muted-foreground">
                        Showing {properties.length === 0 ? 0 : (page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalCount)} of {totalCount} properties
                    </div>
                    <div className="flex space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => p + 1)}
                            disabled={page * pageSize >= totalCount}
                        >
                            Next
                        </Button>
                    </div>
                </div>

                {/* Global Edit Dialog */}
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) setEditingProperty(null)
                }}>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Edit Property</DialogTitle>
                            <DialogDescription>
                                Make changes to your property listing here.
                            </DialogDescription>
                        </DialogHeader>
                        {editingProperty && (
                            <PropertyEditForm
                                property={editingProperty}
                                onSuccess={handleEditSuccess}
                            />
                        )}
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    )
}

