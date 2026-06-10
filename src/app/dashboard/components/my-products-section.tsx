"use client"

import { createClient } from "@/lib/supabase/client"
import { useEffect, useMemo, useState, useTransition, useRef, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, DialogTrigger
} from "@/components/ui/dialog"
import { Package, Plus, Search, Eye, EyeOff, Trash2, Loader2, AlertCircle, Edit2 } from "lucide-react"
import {
  fetchMyListings, createListing, setListingStatus, deleteListing,
  fetchCategoryTree, fetchMyGrants,
  type MyListing, type PimGrant, getProductImages, createProductImage, selectThumbnail, updateProduct, fetchBrands, fetchMyListingById,
  fetchStorefrontCategoryLineageSpecs,
} from "../storefront-actions"
import { Database } from "@/types/supabase"
import { type SpecNode } from "./spec-schema-builder"
import { SpecFieldsEditor, mergeSpecSchemas, validateSpecs } from "./spec-fields-editor"
import { fetchCategoryLineageSpecs, createProduct } from "../actions"
import { BrandLogo } from "@/components/brand-logo"

type StatusFilter = "all" | "active" | "draft" | "out_of_stock" | "archived"

const STATUS_STYLES: Record<string, string> = {
  active:       "bg-emerald-100 text-emerald-700",
  draft:        "bg-slate-100 text-slate-600",
  out_of_stock: "bg-rose-100 text-rose-700",
  archived:     "bg-gray-100 text-gray-500",
  suspended:    "bg-amber-100 text-amber-700",
}
const STATUS_LABELS: Record<string, string> = {
  active: "Active", draft: "Draft", out_of_stock: "Out of stock", archived: "Archived", suspended: "Suspended",
}

type Cat = {
  uuid: string; cat_name: string | null; path_string: string | null
  level: number | null; is_platform: boolean
  category_source: 'platform' | 'storefront'
  spec_schema?: unknown
}

interface Category {
  uuid: string
  cat_name: string | null
  slug: string | null
  level: number | null
  icon_url: string | null
  spec_schema: SpecNode[] | null
  path: string | null
  path_string: string | null
  created_at: string
  is_root?: boolean | null
  inner_cat_reference?: string | null
  global_categories_uuid?: string | null
}


const fmt = (n: number, c = "MNT") => `${c === "MNT" ? "₮" : ""}${n.toLocaleString()}`

export function MyProductsSection({
  selectedCategory,
  onCategoryChange,
}: {
  selectedCategory?: string
  onCategoryChange?: (uuid: string | undefined) => void
} = {}) {

  const [listings, setListings] = useState<MyListing[]>([])
  const [cats, setCats] = useState<Cat[]>([])
  const [grants, setGrants] = useState<PimGrant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>(selectedCategory)
  const [createOpen, setCreateOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  // create form
  const [fName, setFName] = useState("")
  const [fCategory, setFCategory] = useState("")
  const [fPrice, setFPrice] = useState("")
  const [fDiscount, setFDiscount] = useState("")
  const [fStock, setFStock] = useState("")
  const [fCondition, setFCondition] = useState("new")
  const [fDescription, setFDescription] = useState("")
  const [formErr, setFormErr] = useState<string | null>(null)
  const [editProduct, setEditProduct] = useState<MyListing | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [refetchProduct, setRefetchProduct] = useState<MyListing | null>(null)

  const canCreate = grants.some(g => g.can_create_products)

  async function reload() {
    setLoading(true); setError(null)
    try {
      const [l, c, g] = await Promise.all([fetchMyListings(), fetchCategoryTree(), fetchMyGrants()])
      setListings(l)
      setCats(c as Cat[])
      setGrants(g)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { reload() }, [])

  useEffect(() => { setCategoryFilter(selectedCategory) }, [selectedCategory])

  useEffect(() => {
    if (refetchProduct) {
      const refreshedListing = async () => {
        const listing = await fetchMyListingById(refetchProduct.product_uuid)
        setListings(prev => prev.map(p => p.product_uuid === refetchProduct?.product_uuid ? (listing as MyListing) : p))
      }
      refreshedListing()
    }
  }, [refetchProduct])

  const filterCat = useMemo(() =>
    categoryFilter ? cats.find(c => c.uuid === categoryFilter) : undefined,
  [categoryFilter, cats])

  const filtered = useMemo(() => listings.filter(p =>
    (statusFilter === "all" || p.status === statusFilter) &&
    (!filterCat || !filterCat.path_string ||
      (p.category_path_string ?? '') === filterCat.path_string ||
      (p.category_path_string ?? '').startsWith(filterCat.path_string + '.')) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (p.category_path_string ?? "").toLowerCase().includes(search.toLowerCase()))
  ), [listings, statusFilter, search, filterCat])

  const counts = useMemo(() => ({
    all: listings.length,
    active: listings.filter(p => p.status === "active").length,
    draft: listings.filter(p => p.status === "draft").length,
    out_of_stock: listings.filter(p => p.status === "out_of_stock" || p.stock_quantity === 0).length,
    archived: listings.filter(p => p.status === "archived").length,
  }), [listings])

  const togglePublish = (l: MyListing) =>
    startTransition(async () => {
      await setListingStatus(l.listing_uuid, l.status === "active" ? "draft" : "active")
      await reload()
    })

  const remove = (l: MyListing) =>
    startTransition(async () => {
      await deleteListing(l.listing_uuid, l.product_uuid)
      await reload()
    })

  const submitCreate = () => {
    setFormErr(null)
    if (!fName || !fCategory || !fPrice) { setFormErr("Name, category and price are required."); return }
    const fd = new FormData()
    fd.set("name", fName)
    fd.set("category_uuid", fCategory)
    fd.set("price", fPrice)
    if (fDiscount) fd.set("discount_price", fDiscount)
    fd.set("stock_quantity", fStock || "0")
    fd.set("condition", fCondition)
    if (fDescription) fd.set("description", fDescription)
    startTransition(async () => {
      try {
        const product = await createListing(fd)
        setListings(prev => [...prev, product as MyListing])
        setCreateOpen(false)
        setFName(""); setFCategory(""); setFPrice(""); setFDiscount(""); setFStock(""); setFCondition("new"); setFDescription("")
      } catch (e) {
        setFormErr(e instanceof Error ? e.message : "Failed to create product")
      }
    })
  }

  const STATUS_KEYS: StatusFilter[] = ["all", "active", "draft", "out_of_stock", "archived"]

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4" /> {error}
        </div>
      )}

      {!loading && !canCreate && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Your storefront has not been granted catalogue create permission yet. Ask the platform admin to enable a PIM grant.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {STATUS_KEYS.map(key => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${STATUS_STYLES[key] ?? "bg-slate-100 text-slate-700"} ${
              statusFilter === key ? "ring-2 ring-offset-1 ring-current opacity-100" : "opacity-60 hover:opacity-90"
            }`}
          >
            {STATUS_LABELS[key] ?? "All"}
            <span className="font-bold">{counts[key as keyof typeof counts]}</span>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <Package className="h-4 w-4 text-indigo-500" /> My Listings
            {filterCat && (
              <span className="flex items-center gap-1 text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium border border-violet-200">
                {filterCat.cat_name}
                <button
                  type="button"
                  className="leading-none ml-0.5 hover:text-violet-900 font-bold"
                  onClick={() => { setCategoryFilter(undefined); onCategoryChange?.(undefined) }}
                >×</button>
              </span>
            )}
          </CardTitle>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search products…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 w-48 h-8 text-sm"
              />
            </div>

            <AddProductDialog
              selectedCategory={selectedCategory ?? null}
              onCreated={(product) =>
                setListings(prev => [...(prev || []), product as MyListing])
              }
              cats={cats}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="font-semibold">Brand</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-center">Stock</TableHead>
                <TableHead className="text-center">Sold</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground h-24">
                    <Loader2 className="h-5 w-5 animate-spin inline mr-2" /> Loading…
                  </TableCell>
                </TableRow>
              )}
              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground h-24">
                    No products found.
                  </TableCell>
                </TableRow>
              )}
              {!loading && filtered.map(p => (
                <TableRow key={p.listing_uuid}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                        {p.thumbnail_url
                          ? <img src={p.thumbnail_url} alt="" className="h-full w-full object-cover" />
                          : <Package className="h-3.5 w-3.5 text-slate-400" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight text-slate-800">{p.name}</p>
                        <p className="text-[11px] text-muted-foreground font-mono mt-0.5">{p.sku ?? "—"}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.category_path_string ?? "—"}</TableCell>
                  <TableCell>
                      {p.brand_uuid ? (
                        <div className="flex items-center gap-2">
                          <BrandLogo slug={p.brand_slug} name={p.brand_name ?? ""} logoUrl={p.brand_slug} size="sm" />
                          <span className="text-sm text-slate-700 font-medium">{p.brand_name ?? ""}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  <TableCell className="text-right text-sm font-semibold text-slate-700">
                    {p.discount_price != null
                      ? <span><span className="line-through text-slate-400 mr-1 text-xs">{fmt(p.price, p.currency)}</span>{fmt(p.discount_price, p.currency)}</span>
                      : fmt(p.price, p.currency)}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`text-sm font-bold ${p.stock_quantity === 0 ? "text-rose-600" : p.stock_quantity <= 5 ? "text-amber-600" : "text-slate-700"}`}>
                      {p.stock_quantity}
                    </span>
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-600">{p.sold_count}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge className={`text-[11px] border-0 font-semibold px-2 w-fit ${STATUS_STYLES[p.status]}`}>
                        {STATUS_LABELS[p.status] ?? p.status}
                      </Badge>
                      {p.moderation_status === "pending" && (
                        <span className="text-[10px] text-amber-600">Pending review</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => {setEditProduct(p); setIsEditDialogOpen(true)}} disabled={pending} title="Edit">
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost" size="icon" className="h-7 w-7"
                        onClick={() => togglePublish(p)} disabled={pending}
                        title={p.status === "active" ? "Unpublish" : "Publish"}
                      >
                        {p.status === "active"
                          ? <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                          : <Eye className="h-3.5 w-3.5 text-emerald-500" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove(p)} disabled={pending} title="Delete">
                        <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {editProduct && (
        <ProductEditDialog
          product={editProduct}
          open={isEditDialogOpen}
          onOpenChange={(open) => {
            setIsEditDialogOpen(open)
            if (!open) setEditProduct(null)
          }}
          onUpdateProduct={(product) => {setRefetchProduct(product)}}
        />
      )}

    </div>
  )
}

export function ProductEditDialog({
  product,
  open,
  onOpenChange,
  onUpdateProduct,
}: {
  product: MyListing | undefined
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdateProduct: (product: MyListing) => void
}) {
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false)
  const [isBrandDialogOpen, setIsBrandDialogOpen] = useState(false)
  const [productImages, setProductImages] = useState<any[]>([])
  const [showProductImages, setShowProductImages] = useState(false)
  const [thumbnailUrl, setThumbnailUrl] = useState<any>(product?.thumbnail_url)
  const [imagesUrl, setImagesUrl] = useState<string[]>(product?.images_url || [])
  const [brandChange, setBrandChange] = useState<string | null>(null)
  const [removeBrand, setRemoveBrand] = useState<boolean>(false)
  console.log(product);
  if (!product) return null

  const fetchProductImagesFromDb = async (product: MyListing) => {
    const images = await getProductImages(product.product_uuid)
    if (images.length != 0) {
      setProductImages(images)
    } else {
      setProductImages([])
    }
  }

  useEffect(() => {
    if (open) {
      fetchProductImagesFromDb(product)
    }
  }, [open])

  const handleImageUpload = async (url: string, type: 'thumbnail' | 'gallery', file?: File) => {
    const formData = new FormData()
    formData.append('imageType', 'gallery')
    formData.append('productId', product?.product_uuid)
    formData.append('imageUrl', url)
    if (file) {
      formData.append('imageFile', file)
    }
    
    const result = await createProductImage(formData)

    if (result.success == true && result.imageUrl) {
      setImagesUrl([...imagesUrl, result.imageUrl])
      setProductImages(prev => [...(prev ?? []), result.imageUrl])
    }
  }

  const handleThumbnailSubmit = async (file: string) => {
    const formData = new FormData()
    formData.append('imageType', 'thumbnail')
    formData.append('productId', product?.product_uuid)
    formData.append('imageUrl', file)
    if (typeof file !== 'string') {
      formData.append('imageFile', file)
    }
    
    const result = await selectThumbnail(formData)

    if (result.status == true && result.product) {
      setThumbnailUrl(file)
      onUpdateProduct(result.product)
    }
  }

  const handleUpdateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const updatedProduct = await updateProduct(formData)
    onOpenChange(false)
    onUpdateProduct(updatedProduct!)
  }

  const fetchProductImages = async (product: MyListing) => {
    const images = await getProductImages(product.product_uuid)

    if (images.length == 0) {
      setIsImageDialogOpen(true)
    } else {
      setShowProductImages(true)
    }

    setProductImages(images)
  }

  const handleBrandSubmit = async (brandUuid: string, _brandName: string) => {
    setBrandChange(brandUuid ?? '')
    setRemoveBrand(brandUuid === '' ? true : false)
    setIsBrandDialogOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Product</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleUpdateProduct} className="space-y-3">
          <input type="hidden" name="product_uuid" value={product.product_uuid} />
          <input type="hidden" name="listing_uuid" value={product.listing_uuid} /> 
          <input type="hidden" name="productBefore" value={JSON.stringify(product)} />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium">Name</label>
              <Input name="name" defaultValue={product.name} placeholder="Product name" required />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">SKU</label>
              <Input name="sku" defaultValue={product.sku || ''} placeholder="SKU" required />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Slug</label>
            <Input name="slug" defaultValue={product.slug || ''} placeholder="Slug" required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium">Base Price</label>
              <Input name="base_price" type="number" step="0.01" defaultValue={product.price} required />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Discount Price</label>
              <Input name="discount_price" type="number" step="0.01" defaultValue={product.discount_price || ''} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
            <label className="text-sm font-medium">Brand UUID</label>
            <div className="border rounded-md p-2 flex items-center justify-between">
              {product.brand_name || ''}
              <Button type="button" size="sm" variant="outline" onClick={() => setIsBrandDialogOpen(true)/* setIsImageDialogOpen(true) */}>
                Change Brand
              </Button>
            </div>
          </div>
            <div className="space-y-1">
              <label className="text-sm font-medium p-2">Condition</label>
              <Select name="condition" defaultValue={product.condition || 'new'} required>
                <SelectTrigger><SelectValue placeholder="Condition" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                  <SelectItem value="refurbished">Refurbished</SelectItem>
                  <SelectItem value="open_box">Open box</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium">Currency</label>
              <Input name="currency_text" defaultValue={product.currency || ''} placeholder="e.g., ₮" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Stock Quantity</label>
              <Input name="stock_quantity" type="number" defaultValue={product.stock_quantity || 0} />
            </div>
          </div>cc

          <div className="space-y-3">
            <label className="text-sm font-medium">Images</label>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Thumbnail:</span>
                {thumbnailUrl && (
                  <ZoomableImage src={thumbnailUrl} alt="Thumbnail" className="w-16 h-16 object-cover rounded" />
                )}
                <Button type="button" size="sm" variant="outline" onClick={() => fetchProductImages(product)/* setIsImageDialogOpen(true) */}>
                  {thumbnailUrl ? 'Change' : 'Upload'} Thumbnail
                </Button>
              </div>
              
              <div className="space-y-2">
                <span className="text-sm text-muted-foreground">Product Images:</span>
                {productImages.length > 0 && (
                  <div className="flex gap-2 flex-wrap h-30 overflow-y-auto">
                    {productImages.map((url, idx) => (
                      <ZoomableImage key={idx} src={url} alt={`Gallery ${idx}`} className="w-16 h-16 object-cover rounded" />
                    ))}
                  </div>
                )}
                <Button type="button" size="sm" variant="outline" onClick={() => setIsImageDialogOpen(true)}>
                  Add Gallery Image
                </Button>
              </div>
            </div>

            <input type="hidden" name="remove_brand" value={removeBrand ? 'true' : 'false'} />
            <input type="hidden" name="brand_uuidChange" value={brandChange || ''} />  
            <input type="hidden" name="brand_uuid" value={product.listing_uuid || ''} />
            <input type="hidden" name="thumbnail_url" value={thumbnailUrl?String(thumbnailUrl):''} />
            <input type="hidden" name="images_url" value={JSON.stringify(imagesUrl)} />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>

        <BrandDialog
          open={isBrandDialogOpen}
          onOpenChange={setIsBrandDialogOpen}
          onSelect={handleBrandSubmit}
          createProductEdgeCase={false}
        />

        <ImageUploadDialog
          open={isImageDialogOpen}
          onOpenChange={setIsImageDialogOpen}
          onUpload={handleImageUpload}
        />

        <ThumbnailDialog
          open={showProductImages}
          onOpenChange={setShowProductImages}
          onSelect={handleThumbnailSubmit}
          productImages={productImages}
        />

      </DialogContent>
    </Dialog>
  )
}

function ThumbnailDialog({
  open,
  onOpenChange,
  onSelect,
  productImages,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (file: string) => void
  productImages: string[]
}) {
  const [imageUrl, setImageUrl] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setSelectedFiles(files)
    
    const readers = files.map(file => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => {
          resolve(reader.result as string)
        }
        reader.readAsDataURL(file)
      })
    })

    Promise.all(readers).then(urls => {
      setPreviewUrls(urls)
    })
  }

  const fetchThumbnailFromURL = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (selected) {
      try {
        onSelect(selected)
      } catch (error) {
        console.error('Error fetching image:', error)
      }
    }
    
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Image</DialogTitle>
        </DialogHeader>
        <form onSubmit={fetchThumbnailFromURL} className="space-y-4">

          {productImages.length > 0 && (
            <div className="space-y-1">
              <label className="text-sm font-medium">Preview</label>
              <div 
                className="flex gap-2 flex-wrap"
                onClick={() => console.log('click')}
              >
                {productImages.map((url, idx) => (
                  <img 
                    onClick={() => {setSelected(url)}} 
                    key={idx} 
                    src={url} 
                    alt={`Preview ${idx}`} 
                    className={`w-32 h-32 object-cover rounded border 
                                ${productImages.length > 0 ? 'cursor-pointer' : ''}
                                ${selected === url ? 'border-primary' : ''}`
                              } 
                  />
                ))}
              </div>
            </div>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button disabled={!selected} type="submit">Change Thumbnail</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ImageUploadDialog({
  open,
  onOpenChange,
  onUpload,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpload: (url: string, type: 'thumbnail' | 'gallery', file?: File) => void
}) {
  const [imageUrl, setImageUrl] = useState('')
  const [uploadType, setUploadType] = useState<'thumbnail' | 'gallery'>('thumbnail')
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file'>('url')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setSelectedFiles(files)
    
    const readers = files.map(file => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => {
          resolve(reader.result as string)
        }
        reader.readAsDataURL(file)
      })
    })

    Promise.all(readers).then(urls => {
      setPreviewUrls(urls)
    })
  }

  const handleProductImageSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (uploadMethod === 'url' && imageUrl) {
      onUpload(imageUrl, uploadType)
    } else if (uploadMethod === 'file' && selectedFiles.length > 0) {
      selectedFiles.forEach((file, index) => {
        onUpload(previewUrls[index] || '', uploadType, file)
      })
    }
    
    setImageUrl('')
    setSelectedFiles([])
    setPreviewUrls([])
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Image</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleProductImageSubmit} className="space-y-4">

          <div className="space-y-2">
            <label className="text-sm font-medium">Upload Method</label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={uploadMethod === 'file' ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setUploadMethod('file')
                  setImageUrl('')
                  setPreviewUrls([])
                }}
              >
                Local File
              </Button>
            </div>
          </div>

          {uploadMethod === 'url' ? (
            <div className="space-y-1">
              <label className="text-sm font-medium">Image URL</label>
              <Input
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value)
                  setPreviewUrls([e.target.value])
                }}
                placeholder="https://example.com/image.jpg"
                required
              />
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-sm font-medium">Select File</label>
              <Input
                key={uploadMethod}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                required
              />
              <p className="text-xs text-muted-foreground">
                Supports: JPG, PNG, GIF, WebP, SVG (macOS & Windows) - Multiple files allowed
              </p>
            </div>
          )}

          {previewUrls.length > 0 && (
            <div className="space-y-1">
              <label className="text-sm font-medium">Preview</label>
              <div className="flex gap-2 flex-wrap h-80 overflow-y-auto">
                {previewUrls.map((url, idx) => (
                  <img key={idx} src={url} alt={`Preview ${idx}`} className="w-32 h-32 object-cover rounded border" />
                ))}
              </div>
            </div>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Upload</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function BrandDialog({
  open,
  onOpenChange,
  onSelect,
  createProductEdgeCase,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (uuid: string, name: string) => void
  createProductEdgeCase: boolean
}) {
  const [brands, setBrands] = useState<Database['public']['Tables']['brands']['Row'][] | null>([])
  const [brandsLinks, setBrandsLinks] = useState<Database['public']['Tables']['brand_categories']['Row'][] | null>([])
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null)
  const [removeClicked, setRemoveClicked] = useState<boolean>(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await fetchBrands()
        const brandsData = [...(result?.data || [])]
        const linksData = [...(result?.links || [])]
        setBrands(brandsData ? brandsData.map((brand) => brand as Database['public']['Tables']['brands']['Row']) : [])
        setBrandsLinks(linksData ? linksData.map((link) => link as Database['public']['Tables']['brand_categories']['Row']) : [])
      } catch (error) {
        console.error(error)
      }
    }
    fetchData()
  }, [])

  const submitProductBrand = async (e: React.FormEvent) => {
    e.preventDefault()

    if (selectedBrand) {
      try {
        const brand = brands?.find(b => b.uuid === selectedBrand)
        onSelect(selectedBrand, brand?.brand_name || '')
      } catch (error) {
        console.error('Error fetching image:', error)
      }
    } else {
      onSelect('', '')
    }
    
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{createProductEdgeCase ? 'Select a brand' : 'Change Brand'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submitProductBrand} className="space-y-4">

          <div>
            <label className="text-xs font-medium text-muted-foreground">
              Link Brands ({selectedBrand ? 1 : 0} selected)
            </label>
            {brands?.length === 0 ? (
              <p className="text-xs text-muted-foreground mt-1">No brands exist yet.</p>
            ) : (
              <div className="mt-1 max-h-36 overflow-y-auto border rounded-md p-2 grid grid-cols-2 gap-1">
                {brands?.map((b) => (
                  <label key={b.uuid} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted/50 rounded px-1 py-0.5">
                    <input
                      type="checkbox"
                      disabled={removeClicked}
                      checked={selectedBrand === b.uuid}
                      onChange={() => setSelectedBrand(prev => prev === b.uuid ? null : b.uuid)}
                      className="rounded"
                    />
                    {b.brand_name}
                  </label>
                ))}
                <label key={'RemoveKey'} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted/50 rounded px-1 py-0.5">
                  <input
                    type="checkbox"
                    onChange={() => {setSelectedBrand(null); setRemoveClicked(!removeClicked)}}
                    className="rounded"
                  />
                  Remove Brand
                </label>
              </div>
            )}
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Ok</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function buildDescriptionPreview(
  schema: SpecNode[],
  specs: Record<string, unknown>,
  prefix = ''
): string {
  const parts: string[] = []
  for (const node of schema) {
    const fullKey = prefix ? `${prefix}.${node.key}` : node.key
    if (node.type === 'group' && node.children?.length) {
      const child = buildDescriptionPreview(node.children, specs, fullKey)
      if (child) parts.push(child)
    } else {
      const val = specs[fullKey]
      if (val === undefined || val === null || val === '' || val === false) continue
      parts.push(val === true ? `${node.label}: ✓` : `${node.label}: ${val}`)
    }
  }
  return parts.join(' • ')
}

function normalizeSpecSchema(raw: unknown): SpecNode[] {
  if (!raw) return []
  if (Array.isArray(raw)) return raw as SpecNode[]
  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.attribute_groups)) return []
  return (obj.attribute_groups as Array<{
    group_name?: string
    attributes?: Array<{ key: string; type: string; label: string; required?: boolean; options?: string[] }>
  }>).map(g => ({
    key: (g.group_name ?? 'group').toLowerCase().replace(/\s+/g, '_'),
    label: g.group_name ?? 'Group',
    type: 'group' as const,
    required: false,
    children: (g.attributes ?? []).map(a => ({
      key: a.key,
      label: a.label || a.key,
      type: (['text', 'number', 'boolean'].includes(a.type)
        ? a.type
        : ['dropdown', 'select', 'multi_select'].includes(a.type)
        ? 'select'
        : 'text') as SpecNode['type'],
      required: a.required ?? false,
      options: a.options,
    })),
  }))
}

function AddProductDialog({
  selectedCategory,
  onCreated,
  cats,
}: {
  selectedCategory: string | null
  onCreated: (product: MyListing) => void
  cats: Cat[]
}) {

  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [changeOrAddCat, setChangeOrAddCat] = useState<boolean>(!selectedCategory);

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [sku, setSku] = useState('')
  const [basePrice, setBasePrice] = useState('')
  const [discountPrice, setDiscountPrice] = useState('')
  const [currencyText, setCurrencyText] = useState('')
  const [stockQty, setStockQty] = useState('0')

  const [brandUuid, setBrandUuid] = useState<string | null>(null)
  const [brandName, setBrandName] = useState<string | null>(null)
  const [isBrandDialogOpen, setIsBrandDialogOpen] = useState(false)

  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [thumbnailIndex, setThumbnailIndex] = useState<number | null>(null)

  const [specs, setSpecs] = useState<Record<string, unknown>>({})
  const [inheritedSchema, setInheritedSchema] = useState<SpecNode[]>([])
  const [specErrors, setSpecErrors] = useState<Record<string, string>>({})

  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  const [catString, setCatString] = useState<Category | null>(null)

  const toSlug = (n: string) =>
    n.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

  const handleNameChange = (val: string) => {
    setName(val)
    setSlug(prev => (prev === toSlug(name) ? toSlug(val) : prev))
  }

  const resetForm = () => {
    setName(''); setSlug(''); setSku(''); setBasePrice(''); setDiscountPrice('')
    setCurrencyText(''); setStockQty('0')
    setBrandUuid(null); setBrandName(null)
    previewUrls.forEach(u => URL.revokeObjectURL(u))
    setSelectedFiles([]); setPreviewUrls([]); setThumbnailIndex(null)
    setSpecs({}); setInheritedSchema([]); setSpecErrors({})
    setTags([]); setTagInput(''); setSubmitError(null)
    setCategory(null)
    setChangeOrAddCat(!selectedCategory)
  }

  useEffect(() => {
    if (!open || !category) { setInheritedSchema([]); setSpecs({}); setSpecErrors({}); return }
    const cat = cats.find(c => c.uuid === category)
    const fetchFn = cat?.category_source === 'storefront'
      ? fetchStorefrontCategoryLineageSpecs
      : fetchCategoryLineageSpecs
    fetchFn(category).then(ancestors => {
      const merged = mergeSpecSchemas(ancestors.map(a => normalizeSpecSchema(a.spec_schema)))
      setInheritedSchema(merged)
      setSpecs({})
      setSpecErrors({})
    })
  }, [open, category, cats])

  useEffect(() => {
    const fetchCategory = async () => {
      if (!selectedCategory) { setCatString(null); return }
      const supabase = createClient()
      const { data } = await supabase.from("storefront_categories").select("*").eq("uuid", selectedCategory).single()
      setCatString(data || null)
    }
    fetchCategory()
  }, [selectedCategory])

  useEffect(() => {
    if (!changeOrAddCat && selectedCategory) {
      setCategory(selectedCategory)
    } else if (changeOrAddCat) {
      setCategory(null)
    }
  }, [changeOrAddCat, selectedCategory])

  const descriptionPreview = buildDescriptionPreview(inheritedSchema, specs)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    previewUrls.forEach(u => URL.revokeObjectURL(u))
    setSelectedFiles(files)
    setPreviewUrls(files.map(f => URL.createObjectURL(f)))
    setThumbnailIndex(null)
  }

  const addTag = (val: string) => {
    const t = val.trim().toLowerCase()
    if (t) setTags(prev => prev.includes(t) ? prev : [...prev, t])
    setTagInput('')
  }

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput) }
    else if (e.key === 'Backspace' && !tagInput) setTags(prev => prev.slice(0, -1))
  }

  const handleBrandSelect = (uuid: string, bName: string) => {
    setBrandUuid(uuid)
    setBrandName(bName)
    setIsBrandDialogOpen(false)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errors = validateSpecs(inheritedSchema, specs)
    if (Object.keys(errors).length > 0) { setSpecErrors(errors); return }

    const fd = new FormData()
    fd.set('name', name)
    if (slug) fd.set('slug', slug)
    if (sku) fd.set('sku', sku)
    fd.set('price', basePrice)
    if (discountPrice) fd.set('discount_price', discountPrice)
    if (currencyText) fd.set('currency', currencyText)
    fd.set('stock_quantity', stockQty)
    if (brandUuid) fd.set('brand_uuid', brandUuid)
    if (category) fd.set('category_uuid', category)
    fd.set('condition', 'new')
    fd.set('category_source', cats.find(c => c.uuid === category)?.category_source || 'platform')
    fd.set('tags', JSON.stringify(tags))
    fd.set('specs', JSON.stringify(specs))
    if (thumbnailIndex !== null) fd.set('thumbnail_index', String(thumbnailIndex))
    selectedFiles.forEach(f => fd.append('images', f))

    setIsLoading(true)
    setSubmitError(null)
    try {
      const product = await createListing(fd)
      console.log(product);
      onCreated(product as MyListing)
      setOpen(false)
      resetForm()
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create product')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={o => { setOpen(o); if (!o) resetForm() }}>
        <DialogTrigger asChild>
          <Button
            size="sm"
            className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0 hover:from-indigo-600 hover:to-violet-600 shadow-md shadow-indigo-200"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Product
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Product</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Basic Info</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-sm font-medium">Name *</label>
                  <Input value={name} onChange={e => handleNameChange(e.target.value)} placeholder="Product name" required />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Slug *</label>
                  <Input value={slug} onChange={e => setSlug(e.target.value)} placeholder="product-slug" required />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground">Category *</Label>
                    <div className="flex rounded-full border border-blue-200 overflow-hidden text-[11px]">
                      <button
                        type="button"
                        onClick={() => setChangeOrAddCat(false)}
                        className={`px-2.5 py-0.5 transition-colors ${
                          !changeOrAddCat ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 hover:bg-blue-50'
                        }`}
                      >
                        {catString?.cat_name ?? 'Select storefront category'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setChangeOrAddCat(true)}
                        className={`px-2.5 py-0.5 transition-colors ${
                          changeOrAddCat ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 hover:bg-blue-50'
                        }`}
                      >
                        Platform category
                      </button>
                    </div>
                </div>
                {!changeOrAddCat ? (
                  catString ? (
                    <p className="text-xs text-muted-foreground font-mono truncate px-1">
                      {catString.path_string ?? catString.cat_name}
                    </p>
                  ) : (
                    <Select value={category ?? ""} onValueChange={setCategory}>
                      <SelectTrigger><SelectValue placeholder="Select storefront category" /></SelectTrigger>
                      <SelectContent className="max-h-72">
                        {cats.filter(c => c.category_source === 'storefront').map(c => (
                          <SelectItem key={c.uuid} value={c.uuid}>
                            {c.path_string ?? c.cat_name} 🏪
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )
                ) : (
                  <Select value={category ?? ""} onValueChange={setCategory}>
                    <SelectTrigger><SelectValue placeholder="Select platform category" /></SelectTrigger>
                    <SelectContent className="max-h-72">
                      {cats.filter(c => (c.level ?? 0) >= 2).map(c => (
                        <SelectItem key={c.uuid} value={c.uuid}>
                          {c.path_string ?? c.cat_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-sm font-medium">SKU</label>
                  <Input value={sku} onChange={e => setSku(e.target.value)} placeholder="SKU-001" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Stock</label>
                  <Input value={stockQty} onChange={e => setStockQty(e.target.value)} type="number" min="0" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-sm font-medium">Base Price *</label>
                  <Input value={basePrice} onChange={e => setBasePrice(e.target.value)} type="number" step="0.01" min="0" required />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Discount Price</label>
                  <Input value={discountPrice} onChange={e => setDiscountPrice(e.target.value)} type="number" step="0.01" min="0" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Currency</label>
                  <Input value={currencyText} onChange={e => setCurrencyText(e.target.value)} placeholder="" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Brand <span className="font-normal normal-case opacity-60">(optional)</span>
              </p>
              <div className="flex items-center gap-2 border rounded-md px-3 py-2">
                <span className="text-sm flex-1 text-muted-foreground">{brandName ?? 'No brand selected'}</span>
                <Button type="button" size="sm" variant="outline" onClick={() => setIsBrandDialogOpen(true)}>
                  {brandUuid ? 'Change' : 'Select'} Brand
                </Button>
                {brandUuid && (
                  <Button type="button" size="icon" variant="ghost" className="h-7 w-7"
                    onClick={() => { setBrandUuid(null); setBrandName(null) }}>✕</Button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Images <span className="font-normal normal-case opacity-60">(optional — click to set thumbnail)</span>
              </p>
              <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileSelect} />
              <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                {selectedFiles.length > 0 ? `${selectedFiles.length} file(s) selected — Change` : 'Upload Images'}
              </Button>
              {previewUrls.length > 0 && (
                <div className="flex gap-2 flex-wrap mt-1">
                  {previewUrls.map((url, idx) => (
                    <div key={idx} className="relative cursor-pointer"
                      onClick={() => setThumbnailIndex(idx === thumbnailIndex ? null : idx)}>
                      <img src={url} alt={`Preview ${idx}`}
                        className={`w-20 h-20 object-cover rounded border-2 transition-colors ${
                          thumbnailIndex === idx ? 'border-primary' : 'border-border'
                        }`} />
                      {thumbnailIndex === idx && (
                        <span className="absolute bottom-0 inset-x-0 bg-primary/80 text-primary-foreground text-[9px] text-center py-0.5 rounded-b">
                          Thumbnail
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {inheritedSchema.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Specifications</p>
                <SpecFieldsEditor schema={inheritedSchema} value={specs} onChange={setSpecs} errors={specErrors} />
                {descriptionPreview && (
                  <div className="mt-2 rounded-md border border-dashed border-muted-foreground/30 bg-muted/30 px-3 py-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Description preview</p>
                    <p className="text-xs text-foreground/80 leading-relaxed">{descriptionPreview}</p>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tags *</p>
              <div
                className="flex flex-wrap gap-1 min-h-[36px] border rounded-md px-2 py-1.5 focus-within:ring-1 focus-within:ring-ring cursor-text"
                onClick={() => document.getElementById('add-product-tag-input')?.focus()}
              >
                {tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1 bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded-full">
                    {tag}
                    <button type="button" className="leading-none hover:text-destructive"
                      onClick={e => { e.stopPropagation(); setTags(prev => prev.filter(t => t !== tag)) }}>×</button>
                  </span>
                ))}
                <input
                  id="add-product-tag-input"
                  className="flex-1 min-w-[100px] bg-transparent text-sm outline-none"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  onBlur={() => { if (tagInput.trim()) addTag(tagInput) }}
                  placeholder={tags.length === 0 ? 'Type and press Enter or comma…' : ''}
                />
              </div>
              <p className="text-xs text-muted-foreground">Contributes to search_vector — required for full-text search</p>
            </div>

            {submitError && (
              <p className="text-sm text-destructive rounded-md bg-destructive/10 px-3 py-2">{submitError}</p>
            )}

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Creating…' : 'Create Product'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <BrandDialog open={isBrandDialogOpen} onOpenChange={setIsBrandDialogOpen} onSelect={handleBrandSelect} createProductEdgeCase={true} />
    </>
  )
}

function ZoomableImage({
  src,
  alt,
  className,
  fallback,
}: {
  src: string
  alt: string
  className?: string
  fallback?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [hasError, setHasError] = useState(false)

  if (hasError) return <>{fallback ?? null}</>

  return (
    <>
      <img
        src={src}
        alt={alt}
        className={`${className ?? ""} cursor-zoom-in`}
        onClick={(e) => { e.stopPropagation(); setOpen(true) }}
        onError={() => setHasError(true)}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl bg-black/90 border-slate-700 p-4 flex items-center justify-center [&>button]:text-white [&>button]:opacity-80 [&>button]:hover:opacity-100">
          <img
            src={src}
            alt={alt}
            className="max-w-full max-h-[85vh] object-contain rounded cursor-zoom-out"
            onClick={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

