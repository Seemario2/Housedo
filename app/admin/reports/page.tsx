"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    BarChart3,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    Download,
    Calendar,
    Filter,
    Loader2,
    PieChart,
    Users,
    Building,
    DollarSign
} from "lucide-react"

export default function AdminReportsPage() {
    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
                    <p className="text-muted-foreground">Deep dive into platform performance and growth metrics.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="gap-2 rounded-xl">
                        <Calendar className="h-4 w-4" /> This Month
                    </Button>
                    <Button variant="outline" className="gap-2 rounded-xl">
                        <Filter className="h-4 w-4" /> Filters
                    </Button>
                    <Button className="bg-blue-600 hover:bg-blue-700 rounded-xl gap-2">
                        <Download className="h-4 w-4" /> Export All
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <ReportStatCard title="Total Revenue" value="₦4,250,000" change="+12.5%" trend="up" />
                <ReportStatCard title="Active Rentals" value="156" change="+4.2%" trend="up" />
                <ReportStatCard title="User Growth" value="+24" change="-1.5%" trend="down" />
                <ReportStatCard title="Service Success" value="98.2%" change="+0.5%" trend="up" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-none shadow-sm bg-white dark:bg-gray-950">
                    <CardHeader>
                        <CardTitle>Revenue Breakdown</CardTitle>
                        <CardDescription>Monthly revenue by category (Rent, Commission, Repairs).</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80 flex items-center justify-center text-muted-foreground italic border-t mt-4">
                        <div className="flex flex-col items-center gap-2">
                            <BarChart3 className="h-10 w-10 opacity-20" />
                            <span>Interactive charts will be rendered here.</span>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm bg-white dark:bg-gray-950">
                    <CardHeader>
                        <CardTitle>User Demographics</CardTitle>
                        <CardDescription>Distribution of Users across roles and states.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80 flex items-center justify-center text-muted-foreground italic border-t mt-4">
                        <div className="flex flex-col items-center gap-2">
                            <PieChart className="h-10 w-10 opacity-20" />
                            <span>Demographic distribution chart.</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-none shadow-sm bg-white dark:bg-gray-950">
                <CardHeader>
                    <CardTitle>Performance Reports</CardTitle>
                    <CardDescription>Generate and download detailed platform reports.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <ReportTypeCard title="Financial Audit" description="Monthly transaction and tax logs." icon={DollarSign} />
                        <ReportTypeCard title="Property Occupancy" description="Retention and vacancy rate analysis." icon={Building} />
                        <ReportTypeCard title="Service Quality" description="Provider ratings and resolution times." icon={Users} />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

function ReportStatCard({ title, value, change, trend }: any) {
    return (
        <Card className="border-none shadow-sm bg-white dark:bg-gray-950">
            <CardContent className="p-6">
                <div className="text-xs font-medium text-muted-foreground mb-1">{title}</div>
                <div className="text-2xl font-bold mb-2">{value}</div>
                <div className="flex items-center gap-1">
                    {trend === 'up' ? (
                        <ArrowUpRight className="h-3 w-3 text-green-500" />
                    ) : (
                        <ArrowDownRight className="h-3 w-3 text-red-500" />
                    )}
                    <span className={cn(
                        "text-[10px] font-bold",
                        trend === 'up' ? "text-green-600" : "text-red-600"
                    )}>{change}</span>
                    <span className="text-[10px] text-muted-foreground ml-1">vs last month</span>
                </div>
            </CardContent>
        </Card>
    )
}

function ReportTypeCard({ title, description, icon: Icon }: any) {
    return (
        <div className="p-4 border rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors flex items-start gap-3 group cursor-pointer">
            <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
                <h4 className="font-bold text-sm">{title}</h4>
                <p className="text-xs text-muted-foreground">{description}</p>
            </div>
            <Download className="h-4 w-4 text-gray-300 group-hover:text-blue-600 transition-colors" />
        </div>
    )
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ')
}
