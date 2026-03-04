"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
// import { Button } from "@/components/ui/button"
import {
    LayoutDashboard,
    Building,
    MessageSquare,
    Settings,
    CreditCard,
    Users,
    Wallet,
    Wrench,
    History,
    Bell,
    LogOut,
    BarChart,
    ArrowUpRight,
    DollarSign,
    Briefcase,
    ClipboardList,
    Image,
    Star,
    Search
} from "lucide-react"

interface DashboardNavProps extends React.HTMLAttributes<HTMLElement> {
    userRole?: string | null
    isVerified?: boolean
    onClick?: () => void
}

export function DashboardNav({ className, userRole, isVerified, ...props }: DashboardNavProps) {
    const router = useRouter()
    const pathname = usePathname()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push("/login")
    }

    const items = [
        // Shared
        {
            title: "Dashboard",
            href: "/dashboard",
            icon: LayoutDashboard,
            roles: ["landlord", "tenant", "service_provider"],
        },
        // Provider Specific
        {
            title: "Available Jobs",
            href: "/maintenance/available",
            icon: Search,
            roles: ["service_provider"],
        },
        {
            title: "Assigned Jobs",
            href: "/maintenance/assigned",
            icon: ClipboardList,
            roles: ["service_provider"],
        },
        {
            title: "My Portfolio",
            href: "/portfolio",
            icon: Image,
            roles: ["service_provider"],
        },
        {
            title: "Reviews",
            href: "/reviews",
            icon: Star,
            roles: ["service_provider"],
        },
        // Tenant Specific
        {
            title: "My Property",
            href: "/my-property",
            icon: Building,
            roles: ["tenant"],
        },
        {
            title: "My Wallet",
            href: "/wallet",
            icon: Wallet,
            roles: ["tenant"],
        },
        {
            title: "Pay Bills",
            href: "/pay-bills",
            icon: CreditCard,
            roles: ["tenant"],
        },
        {
            title: "Maintenance",
            href: "/requests",
            icon: Wrench,
            roles: ["tenant"],
        },
        {
            title: "History",
            href: "/history",
            icon: History,
            roles: ["tenant"],
        },
        // Landlord Specific
        {
            title: "Properties",
            href: "/properties",
            icon: Building,
            roles: ["landlord"],
        },
        {
            title: "Tenants",
            href: "/tenants",
            icon: Users,
            roles: ["landlord"],
        },
        {
            title: "Earnings",
            href: "/earnings",
            icon: DollarSign,
            roles: ["landlord", "service_provider"],
        },
        {
            title: "Withdrawals",
            href: "/withdrawals",
            icon: ArrowUpRight,
            roles: ["landlord"],
        },
        {
            title: "Maintenance",
            href: "/requests",
            icon: Wrench,
            roles: ["landlord"],
        },
        {
            title: "Reports",
            href: "/reports",
            icon: BarChart,
            roles: ["landlord"],
        },
        // Shared
        {
            title: "Messages",
            href: "/messages",
            icon: MessageSquare,
            roles: ["landlord", "tenant", "service_provider"],
        },
        {
            title: "Notifications",
            href: "/notifications",
            icon: Bell,
            roles: ["landlord", "tenant", "service_provider"],
        },
        {
            title: "Settings",
            href: "/settings",
            icon: Settings,
            roles: ["landlord", "tenant", "service_provider"],
        },
    ]

    // Only show items if role is confirmed
    const filteredItems = userRole
        ? items.filter(item => {
            const hasRole = item.roles.includes(userRole)
            if (!hasRole) return false

            // Verification restriction for Wallet - disabling for now as per requirements
            // if (item.title === "My Wallet" && userRole === "tenant" && !isVerified) {
            //     return false
            // }

            return true
        })
        : []

    return (
        <nav className={cn("flex flex-col space-y-1", className)} {...props}>
            {filteredItems.map((item) => {
                const isActive = pathname === item.href
                return (
                    <Link key={item.href} href={item.href} onClick={props.onClick}>
                        <span className={cn(
                            "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors mb-1",
                            isActive
                                ? "bg-blue-600/10 text-blue-600 dark:bg-blue-600/20 dark:text-blue-400"
                                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                        )}>
                            <item.icon className={cn("mr-3 h-5 w-5", isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-400")} />
                            <span>{item.title}</span>
                        </span>
                    </Link>
                )
            })}
            <button
                onClick={handleLogout}
                className="group flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20 mt-4 transition-colors"
            >
                <LogOut className="mr-3 h-5 w-5" />
                <span>Logout</span>
            </button>
        </nav>
    )
}
