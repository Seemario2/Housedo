
"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Calendar, FileText, Home, MapPin, Upload } from "lucide-react"
import Link from "next/link"
import { MaintenanceStatusTimeline } from "@/components/maintenance/maintenance-status-timeline"
import { MaintenanceChat } from "@/components/maintenance/maintenance-chat"
import { MaintenanceRequest } from "@/types/maintenance"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function ProviderJobDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const requestId = params.id as string

    const [request, setRequest] = useState<MaintenanceRequest | null>(null)
    const [logs, setLogs] = useState<any[]>([])
    const [currentUser, setCurrentUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/login')
                return
            }
            setCurrentUser(user)

            // Fetch request details
            const { data: req, error } = await supabase
                .from('maintenance_requests')
                .select(`
                    *,
                    property:properties (
                        title,
                        address
                    ),
                    tenant:profiles (
                        name
                    )
                `)
                .eq('id', requestId)
                .single()

            if (error) {
                console.error('Error fetching request:', error)
            } else {
                setRequest(req)
            }

            // Fetch logs
            const { data: statusLogs } = await supabase
                .from('maintenance_status_logs')
                .select('*')
                .eq('request_id', requestId)
                .order('created_at', { ascending: false })

            setLogs(statusLogs || [])
            setLoading(false)
        }

        fetchData()
    }, [requestId, router])

    const updateStatus = async (newStatus: string) => {
        const { error } = await supabase
            .from('maintenance_requests')
            .update({ status: newStatus })
            .eq('id', requestId)

        if (error) {
            console.error('Error updating status:', error)
            alert('Failed to update status. Check permissions.')
        } else {
            window.location.reload()
        }
    }

    if (loading) return <div className="p-8">Loading...</div>
    if (!request) return <div className="p-8">Job not found</div>

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/provider/jobs">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">{request.title}</h2>
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Badge variant="outline">{request.status}</Badge>
                        <span>•</span>
                        <span className="capitalize">{request.priority} Priority</span>
                    </div>
                </div>
                <div className="ml-auto flex gap-2">
                    {request.status === 'awaiting_provider_acceptance' && (
                        <>
                            <Button onClick={() => updateStatus('assigned')}>
                                Accept Job
                            </Button>
                            <Button variant="destructive" onClick={() => updateStatus('reviewed')}>
                                Reject Job
                            </Button>
                        </>
                    )}
                    {request.status === 'assigned' && (
                        <Button onClick={() => updateStatus('in_progress')}>
                            Start Job
                        </Button>
                    )}
                    {request.status === 'in_progress' && (
                        <Button onClick={() => updateStatus('awaiting_landlord_confirmation')}>
                            Mark Completed
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-7">
                <div className="col-span-4 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Job Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Home className="h-4 w-4" /> Property
                                    </span>
                                    <p>{request.property?.title}</p>
                                    <p className="text-xs text-muted-foreground flex items-center mt-1">
                                        <MapPin className="h-3 w-3 mr-1" />
                                        {request.property?.address}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Calendar className="h-4 w-4" /> Date Assigned
                                    </span>
                                    {/* Assuming update_at approximates assignment time if status matches, or just show created_at */}
                                    <p>{new Date(request.updated_at).toLocaleDateString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <FileText className="h-4 w-4" /> Category
                                    </span>
                                    <p className="capitalize">{request.category || 'General'}</p>
                                </div>
                            </div>

                            <Separator />

                            <div>
                                <h4 className="font-semibold mb-2">Description</h4>
                                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                    {request.description}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Tabs defaultValue="timeline">
                        <TabsList>
                            <TabsTrigger value="timeline">Timeline</TabsTrigger>
                            <TabsTrigger value="chat">Communication</TabsTrigger>
                        </TabsList>
                        <TabsContent value="timeline" className="mt-4">
                            <Card>
                                <CardContent className="pt-6">
                                    <MaintenanceStatusTimeline
                                        currentStatus={request.status}
                                        logs={logs}
                                    />
                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="chat" className="mt-4">
                            <MaintenanceChat
                                requestId={request.id}
                                currentUserId={currentUser.id}
                            />
                        </TabsContent>
                    </Tabs>
                </div>

                <div className="col-span-3 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Proof of Work</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Before / After Images</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="h-24 bg-muted rounded border border-dashed flex items-center justify-center text-muted-foreground text-xs">
                                        Start Image
                                    </div>
                                    <div className="h-24 bg-muted rounded border border-dashed flex items-center justify-center text-muted-foreground text-xs">
                                        Completion Image
                                    </div>
                                </div>
                                <Input type="file" disabled />
                                <p className="text-xs text-muted-foreground">Image upload implementation pending storage setup.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
