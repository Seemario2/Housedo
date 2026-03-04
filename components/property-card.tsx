import Link from "next/link"
import Image from "next/image"
import { Home, MapPin, Tag } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from "@/components/ui/card"
import { Property } from "@/types"

interface PropertyCardProps {
    property: Property
}

export function PropertyCard({ property }: PropertyCardProps) {
    return (
        <Card className="overflow-hidden group flex flex-col h-full hover:shadow-lg transition-shadow border-muted/50">
            <div className="aspect-[4/3] w-full bg-muted relative overflow-hidden">
                {property.images && property.images.length > 0 ? (
                    <Image
                        src={property.images[0]}
                        alt={property.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground bg-primary/5">
                        <Home className="h-10 w-10 opacity-20" />
                    </div>
                )}

                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-background/90 backdrop-blur font-medium text-[10px] uppercase tracking-wider">
                        {property.type}
                    </Badge>
                </div>

                <div className="absolute top-3 right-3">
                    <Badge className={`uppercase text-[10px] ${property.status === 'available' ? 'bg-green-500 hover:bg-green-600' : 'bg-yellow-500 hover:bg-yellow-600'
                        }`}>
                        {property.status}
                    </Badge>
                </div>
            </div>

            <CardHeader className="p-4 pb-2 space-y-1">
                <div className="flex items-center text-primary text-[10px] uppercase font-bold tracking-widest">
                    <Tag className="mr-1 h-3 w-3" />
                    PRMS Verified
                </div>
                <h3 className="font-bold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                    {property.title}
                </h3>
                <div className="flex items-center text-sm text-muted-foreground font-medium">
                    <MapPin className="mr-1 h-3 w-3 text-red-500" />
                    {property.area}, {property.city}
                </div>
            </CardHeader>

            <CardContent className="p-4 pt-0 flex-1">
                <div className="flex flex-baseline gap-1 mt-1">
                    <span className="text-xl font-extrabold text-foreground">₦{property.price.toLocaleString()}</span>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase self-end mb-1">/ year</span>
                </div>
                <p className="text-xs text-muted-foreground mt-3 line-clamp-2 leading-relaxed">
                    {property.description || "Experience living in this beautiful property located in the heart of the city."}
                </p>
            </CardContent>

            <CardFooter className="p-4 pt-0 mt-auto">
                <Link href={`/listings/${property.id}`} className="w-full">
                    <Button className="w-full font-bold shadow-sm" variant="outline">
                        View Details
                    </Button>
                </Link>
            </CardFooter>
        </Card>
    )
}
