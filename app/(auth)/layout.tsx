import Link from "next/link"
import { Building2 } from "lucide-react"

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4 md:p-8">
            <Link href="/" className="absolute left-4 top-4 md:left-8 md:top-8 flex items-center gap-2 font-bold text-lg">
                <Building2 className="h-6 w-6" />
                <span>PRMS</span>
            </Link>
            <div className="w-full max-w-md space-y-4">
                {children}
            </div>
        </div>
    )
}
