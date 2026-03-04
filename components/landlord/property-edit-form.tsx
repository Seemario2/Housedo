"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, X, Plus, ImageIcon } from "lucide-react"
import { Property, PropertyStatus } from "@/types"

interface PropertyEditFormProps {
    property: Property
    onSuccess: () => void
}

export function PropertyEditForm({ property, onSuccess }: PropertyEditFormProps) {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState<Partial<Property>>({
        title: property.title,
        price: property.price,
        address: property.address,
        city: property.city,
        state: property.state,
        zip_code: property.zip_code,
        area: property.area,
        type: property.type,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        square_footage: property.square_footage,
        status: property.status,
        description: property.description,
        amenities: property.amenities || [],
        images: property.images || [],
    })

    // Local state for comma-separated amenities string
    const [amenitiesString, setAmenitiesString] = useState(property.amenities?.join(', ') || '')
    // State for image handling
    const [existingImages, setExistingImages] = useState<string[]>(property.images || [])
    const [newFiles, setNewFiles] = useState<File[]>([])
    const [newPreviews, setNewPreviews] = useState<string[]>([])

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const addedFiles = Array.from(e.target.files)
            setNewFiles(prev => [...prev, ...addedFiles])

            const addedPreviews = addedFiles.map(file => URL.createObjectURL(file))
            setNewPreviews(prev => [...prev, ...addedPreviews])
        }
    }

    const removeExistingImage = (index: number) => {
        setExistingImages(prev => prev.filter((_, i) => i !== index))
    }

    const removeNewFile = (index: number) => {
        setNewFiles(prev => prev.filter((_, i) => i !== index))
        URL.revokeObjectURL(newPreviews[index])
        setNewPreviews(prev => prev.filter((_, i) => i !== index))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error("Not authenticated")

            const uploadedUrls: string[] = []

            // 1. Upload new files if any
            for (const file of newFiles) {
                const fileExt = file.name.split('.').pop()
                const fileName = `${user.id}-${Math.random()}.${fileExt}`
                const filePath = `${fileName}`

                let { error: uploadError } = await supabase.storage
                    .from('properties')
                    .upload(filePath, file)

                if (uploadError) throw uploadError

                const { data: { publicUrl } } = supabase.storage.from('properties').getPublicUrl(filePath)
                uploadedUrls.push(publicUrl)
            }

            // 2. Combine existing (filtered) and new uploaded URLs
            const finalImageUrls = [...existingImages, ...uploadedUrls]

            // 3. Process amenities
            const processedAmenities = amenitiesString.split(',').map(s => s.trim()).filter(Boolean)

            // 4. Update database
            const processedData = {
                ...formData,
                amenities: processedAmenities,
                images: finalImageUrls
            }

            const { error } = await supabase
                .from('properties')
                .update(processedData)
                .eq('id', property.id)

            if (error) throw error

            onSuccess()
        } catch (error: any) {
            console.error("Error updating property:", error)
            alert(`Failed to update property: ${error.message}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 px-1">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="type">Property Type</Label>
                        <Select
                            value={formData.type}
                            onValueChange={(value) => setFormData({ ...formData, type: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Apartment">Apartment</SelectItem>
                                <SelectItem value="House">House</SelectItem>
                                <SelectItem value="Duplex">Duplex</SelectItem>
                                <SelectItem value="Studio">Studio</SelectItem>
                                <SelectItem value="Office">Office</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="price">Price (₦/year)</Label>
                        <Input
                            id="price"
                            type="number"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select
                            value={formData.status}
                            onValueChange={(value: PropertyStatus) => setFormData({ ...formData, status: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="available">Available</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="rented">Rented</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Location Section */}
                <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                        id="address"
                        value={formData.address || ''}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="123 Main St"
                    />
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input
                            id="city"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="state">State</Label>
                        <Input
                            id="state"
                            value={formData.state || ''}
                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="zip_code">Zip Code</Label>
                        <Input
                            id="zip_code"
                            value={formData.zip_code || ''}
                            onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="area">Area/Neighborhood</Label>
                    <Input
                        id="area"
                        value={formData.area}
                        onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                        required
                    />
                </div>

                {/* Specs Section */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="bedrooms">Bedrooms</Label>
                        <Input
                            id="bedrooms"
                            type="number"
                            value={formData.bedrooms || ''}
                            onChange={(e) => setFormData({ ...formData, bedrooms: Number(e.target.value) })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bathrooms">Bathrooms</Label>
                        <Input
                            id="bathrooms"
                            type="number"
                            value={formData.bathrooms || ''}
                            onChange={(e) => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="sqft">Square Footage</Label>
                        <Input
                            id="sqft"
                            type="number"
                            value={formData.square_footage || ''}
                            onChange={(e) => setFormData({ ...formData, square_footage: Number(e.target.value) })}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="amenities">Amenities (comma separated)</Label>
                    <Input
                        id="amenities"
                        value={amenitiesString}
                        onChange={(e) => setAmenitiesString(e.target.value)}
                        placeholder="Pool, Gym, Parking, WiFi"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                        id="description"
                        value={formData.description || ''}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                    />
                </div>

                {/* Images Section */}
                <div className="space-y-4 border-t pt-4">
                    <h3 className="text-sm font-semibold uppercase tracking-widest text-primary flex items-center">
                        <ImageIcon className="mr-2 h-4 w-4" /> Manage Property Images
                    </h3>

                    {/* Existing Images */}
                    {existingImages.length > 0 && (
                        <div className="space-y-2">
                            <Label>Existing Images</Label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {existingImages.map((url, index) => (
                                    <div key={`existing-${index}`} className="relative group aspect-square rounded-md overflow-hidden border">
                                        <img src={url} alt={`Existing ${index + 1}`} className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeExistingImage(index)}
                                            className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* New Previews */}
                    {newPreviews.length > 0 && (
                        <div className="space-y-2">
                            <Label>New Images to Upload</Label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {newPreviews.map((preview, index) => (
                                    <div key={`new-${index}`} className="relative group aspect-square rounded-md overflow-hidden border border-primary/50">
                                        <img src={preview} alt={`New Preview ${index + 1}`} className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeNewFile(index)}
                                            className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-100 group-hover:bg-red-600 transition-colors"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                        <div className="absolute bottom-0 left-0 right-0 bg-primary/20 py-0.5 text-[8px] text-center font-bold uppercase tracking-tighter">New</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="p-4 border-2 border-dashed rounded-lg bg-background">
                        <Label htmlFor="new-images" className="block mb-2 font-bold flex items-center cursor-pointer">
                            <Plus className="mr-2 h-4 w-4" /> Add More Images
                        </Label>
                        <Input
                            id="new-images"
                            type="file"
                            multiple
                            accept="image/*"
                            className="cursor-pointer"
                            onChange={handleFileChange}
                        />
                        <p className="text-[10px] text-muted-foreground mt-2 uppercase font-bold tracking-tighter">
                            Choose more photos to add to this listing.
                        </p>
                    </div>
                </div>
            </div>

            <Button type="submit" className="w-full font-bold h-11" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
            </Button>
        </form>
    )
}
