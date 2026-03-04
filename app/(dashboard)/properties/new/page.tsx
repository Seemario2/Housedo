"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Image as ImageIcon, Building2, Plus, X } from "lucide-react"

export default function PostPropertyPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [files, setFiles] = useState<File[]>([])
    const [previews, setPreviews] = useState<string[]>([])
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        price: "",
        address: "",
        city: "",
        state: "",
        area: "",
        zip_code: "",
        type: "Apartment",
        bedrooms: "",
        bathrooms: "",
        square_footage: "",
    })
    const [amenitiesString, setAmenitiesString] = useState("")

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files)
            setFiles(prev => [...prev, ...newFiles])

            const newPreviews = newFiles.map(file => URL.createObjectURL(file))
            setPreviews(prev => [...prev, ...newPreviews])
        }
    }

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index))
        URL.revokeObjectURL(previews[index])
        setPreviews(prev => prev.filter((_, i) => i !== index))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                alert("You must be logged in to post a property.")
                setLoading(false)
                return
            }

            let imageUrls: string[] = []

            // 1. Upload files
            for (const file of files) {
                const fileExt = file.name.split('.').pop()
                const fileName = `${user.id}-${Math.random()}.${fileExt}`
                const filePath = `${fileName}`

                let { error: uploadError } = await supabase.storage
                    .from('properties')
                    .upload(filePath, file)

                if (uploadError) throw uploadError

                const { data: { publicUrl } } = supabase.storage.from('properties').getPublicUrl(filePath)
                imageUrls.push(publicUrl)
            }

            // 2. Process amenities
            const amenities = amenitiesString.split(',').map(s => s.trim()).filter(Boolean)

            // 3. Insert into database
            const { error } = await supabase.from("properties").insert({
                title: formData.title,
                description: formData.description,
                price: parseFloat(formData.price),
                address: formData.address,
                city: formData.city,
                state: formData.state,
                area: formData.area,
                zip_code: formData.zip_code,
                type: formData.type,
                bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : null,
                bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : null,
                square_footage: formData.square_footage ? parseInt(formData.square_footage) : null,
                amenities: amenities,
                images: imageUrls,
                landlord_id: user.id,
                status: "available",
            })

            if (error) throw error

            alert("Property posted successfully!")
            router.push("/dashboard")
        } catch (error: any) {
            console.error("Error creating property:", error)
            alert(`Failed to post property: ${error.message}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex justify-center p-8 bg-muted/30 min-h-screen">
            <Card className="w-full max-w-3xl shadow-lg">
                <CardHeader className="border-b space-y-1">
                    <CardTitle className="text-2xl font-bold">Post a New Property</CardTitle>
                    <CardDescription>Fill in the details below to list your property on PRMS.</CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-8 p-6">
                        {/* Basic Info */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold uppercase tracking-widest text-primary flex items-center">
                                <Building2 className="mr-2 h-4 w-4" /> Property Details
                            </h3>
                            <div className="space-y-2">
                                <Label htmlFor="title">Property Title</Label>
                                <Input id="title" name="title" placeholder="e.g. Modern 2-Bedroom Apartment in Lekki" required value={formData.title} onChange={handleChange} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea id="description" name="description" placeholder="Describe the property's best features..." required className="min-h-[120px]" value={formData.description} onChange={handleChange} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="price">Annual Rent (₦)</Label>
                                    <Input id="price" name="price" type="number" placeholder="500000" required value={formData.price} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="type">Property Type</Label>
                                    <select
                                        name="type"
                                        value={formData.type}
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        onChange={handleChange}
                                    >
                                        <option value="Apartment">Apartment</option>
                                        <option value="Studio">Studio</option>
                                        <option value="Duplex">Duplex</option>
                                        <option value="House">House</option>
                                        <option value="Office">Office</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="city">City</Label>
                                    <Input id="city" name="city" placeholder="Lagos" required value={formData.city} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="area">Area/Neighborhood</Label>
                                    <Input id="area" name="area" placeholder="Lekki Phase 1" required value={formData.area} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="address">Full Address</Label>
                                <Input id="address" name="address" placeholder="e.g. 123 Admiralty Way" required value={formData.address} onChange={handleChange} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="state">State</Label>
                                    <Input id="state" name="state" placeholder="Lagos" value={formData.state} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="zip_code">Zip Code (Optional)</Label>
                                    <Input id="zip_code" name="zip_code" placeholder="101233" value={formData.zip_code} onChange={handleChange} />
                                </div>
                            </div>
                        </div>

                        {/* Specs Section */}
                        <div className="space-y-4 border-t pt-4">
                            <h3 className="text-sm font-semibold uppercase tracking-widest text-primary flex items-center">
                                <Building2 className="mr-2 h-4 w-4" /> Property Specifications
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="bedrooms">Bedrooms</Label>
                                    <Input id="bedrooms" name="bedrooms" type="number" placeholder="2" value={formData.bedrooms} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="bathrooms">Bathrooms</Label>
                                    <Input id="bathrooms" name="bathrooms" type="number" placeholder="2" value={formData.bathrooms} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="square_footage">Sqft (Optional)</Label>
                                    <Input id="square_footage" name="square_footage" type="number" placeholder="1200" value={formData.square_footage} onChange={handleChange} />
                                </div>
                            </div>
                        </div>

                        {/* Amenities Section */}
                        <div className="space-y-4 border-t pt-4">
                            <h3 className="text-sm font-semibold uppercase tracking-widest text-primary flex items-center">
                                <Plus className="mr-2 h-4 w-4" /> Amenities
                            </h3>
                            <div className="space-y-2">
                                <Label htmlFor="amenities">Amenities (comma separated)</Label>
                                <Input
                                    id="amenities"
                                    placeholder="Pool, Gym, Parking, WiFi, Security"
                                    value={amenitiesString}
                                    onChange={(e) => setAmenitiesString(e.target.value)}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Enter amenities separated by commas.
                                </p>
                            </div>
                        </div>

                        {/* Images Section */}
                        <div className="space-y-6 pt-4 border-t">
                            <h3 className="text-sm font-semibold uppercase tracking-widest text-primary flex items-center">
                                <ImageIcon className="mr-2 h-4 w-4" /> Property Media
                            </h3>

                            <div className="space-y-4">
                                <div className="p-4 border-2 border-dashed rounded-lg bg-background">
                                    <Label htmlFor="image" className="block mb-2 font-bold flex items-center">
                                        Primary Photo (Upload)
                                    </Label>
                                    <Input
                                        id="image"
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        className="cursor-pointer"
                                        onChange={handleFileChange}
                                    />
                                    <p className="text-[10px] text-muted-foreground mt-2 uppercase font-bold tracking-tighter">
                                        Select one or more photos. The first image will be used as the primary photo.
                                    </p>
                                </div>

                                {previews.length > 0 && (
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                                        {previews.map((preview, index) => (
                                            <div key={index} className="relative group aspect-square rounded-md overflow-hidden border">
                                                <img
                                                    src={preview}
                                                    alt={`Preview ${index + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeFile(index)}
                                                    className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between border-t p-6 bg-muted/10">
                        <Button variant="ghost" type="button" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" disabled={loading} className="px-8 font-bold">
                            {loading ? "Creating Listing..." : "Post Property"}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
