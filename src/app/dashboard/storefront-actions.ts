'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/supabase'

type ListingStatus = Database['public']['Enums']['listing_status']
type ListingCondition = Database['public']['Enums']['listing_condition']

export type CurrentStorefront = {
  uuid: string
  store_name: string | null
  business_name: string | null
  contact: string | null
  email: string | null
  website_url: string | null
  thumbnail_url: string | null
  banner_url: string | null
  tagline: string | null
  description: string | null
  intro_video_url: string | null
  membership_type: string | null
  role_key: string | null
  user_pfp_url: string | null
}

export type PimGrant = {
  uuid: string
  category_path: string | null
  can_create_products: boolean
  can_extend_categories: boolean
  can_use_custom_specs: boolean
  can_manage_brands: boolean
  can_export_products: boolean
  requires_moderation: boolean
  max_products: number | null
  is_active: boolean
}

export type MyListing = {
  listing_uuid: string
  product_uuid: string
  name: string
  sku: string | null
  thumbnail_url: string | null
  category_path_string: string | null
  brand_name: string | null
  price: number
  discount_price: number | null
  currency: string
  stock_quantity: number
  status: ListingStatus
  condition: ListingCondition
  sold_count: number
  moderation_status: string
  created_at: string
  updated_at?: string
  images_url: string[]
  slug?: string
  brand_uuid?: string
  brand_slug: string
}

/** Resolve the storefront the signed-in user belongs to (+ their role). */
export async function getCurrentStorefront(): Promise<CurrentStorefront | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const [memberRes, profileRes] = await Promise.all([
    supabase
      .from('storefront_members')
      .select('role_key, storefront_uuid, store_front:storefront_uuid (uuid, store_name, business_name, contact, email, website_url, thumbnail_url, banner_url, tagline, description, intro_video_url, membership_type)')
      .eq('user_uuid', user.id)
      .eq('is_active', true)
      .maybeSingle(),
    supabase
      .from('profiles')
      .select('pfp_url')
      .eq('uuid', user.id)
      .maybeSingle(),
  ])

  const member = memberRes.data
  if (!member?.store_front) return null
  // store_front may come back as object (single FK)
  const sf = Array.isArray(member.store_front) ? member.store_front[0] : member.store_front
  if (!sf) return null

  return {
    uuid: sf.uuid,
    store_name: sf.store_name,
    business_name: sf.business_name,
    contact: sf.contact,
    email: (sf as Record<string, unknown>).email as string | null ?? null,
    website_url: (sf as Record<string, unknown>).website_url as string | null ?? null,
    thumbnail_url: sf.thumbnail_url,
    banner_url: (sf as Record<string, unknown>).banner_url as string | null ?? null,
    tagline: (sf as Record<string, unknown>).tagline as string | null ?? null,
    description: (sf as Record<string, unknown>).description as string | null ?? null,
    intro_video_url: (sf as Record<string, unknown>).intro_video_url as string | null ?? null,
    membership_type: sf.membership_type as string | null,
    role_key: member.role_key,
    user_pfp_url: profileRes.data?.pfp_url ?? null,
  }
}

/** Active PIM governance grants the platform has given this storefront. */
export async function fetchMyGrants(): Promise<PimGrant[]> {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) return []

  const { data } = await supabase
    .from('storefront_pim_grants')
    .select('*')
    .eq('storefront_uuid', sf.uuid)
    .eq('is_active', true)

  return (data ?? []).map(g => ({
    uuid: g.uuid,
    category_path: (g.category_path as string | null) ?? null,
    can_create_products: g.can_create_products,
    can_extend_categories: g.can_extend_categories,
    can_use_custom_specs: g.can_use_custom_specs,
    can_manage_brands: g.can_manage_brands,
    can_export_products: g.can_export_products,
    requires_moderation: g.requires_moderation,
    max_products: g.max_products,
    is_active: g.is_active,
  }))
}

/** All listings owned by the current storefront, joined with their canonical product. */
export async function fetchMyListings(): Promise<MyListing[]> {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) return []

  const { data, error } = await supabase
    .from('listings')
    .select(`
      uuid, product_uuid, price, discount_price, currency, stock_quantity,
      status, condition, sold_count, created_at, updated_at,
      products!inner (
        name, sku, thumbnail_url, slug, category_path_string, moderation_status, brand_uuid,
        brands ( brand_name, uuid, slug )
      )
    `)
    .eq('storefront_uuid', sf.uuid)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  return (data ?? []).map((l) => {
    const p = Array.isArray(l.products) ? l.products[0] : l.products
    const brand = p?.brands ? (Array.isArray(p.brands) ? p.brands[0] : p.brands) : null
    return {
      listing_uuid: l.uuid,
      product_uuid: l.product_uuid,
      name: p?.name ?? '—',
      sku: p?.sku ?? null,
      slug: p?.slug ?? null,
      thumbnail_url: p?.thumbnail_url ?? null,
      category_path_string: p?.category_path_string ?? null,
      brand_name: brand?.brand_name ?? null,
      price: Number(l.price),
      discount_price: l.discount_price != null ? Number(l.discount_price) : null,
      currency: l.currency,
      stock_quantity: l.stock_quantity,
      status: l.status,
      condition: l.condition,
      sold_count: l.sold_count,
      moderation_status: (p?.moderation_status as string) ?? 'approved',
      created_at: l.created_at,
      updated_at: l.updated_at ?? undefined,
      images_url: [],
      products: l['products'],
      brand_uuid: brand?.uuid,
      brand_slug: brand?.slug
    }
  })
}

export async function fetchMyListingById(productUuid: string) {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from('listings')
      .select(`
        uuid, product_uuid, price, discount_price, currency, stock_quantity,
        status, condition, sold_count, created_at, updated_at,
        products!inner (
          name, sku, thumbnail_url, slug, category_path_string, moderation_status, brand_uuid,
          brands ( brand_name, uuid, slug)
        )
      `)
      .eq('product_uuid', productUuid)
      .maybeSingle()

    const p = Array.isArray(data?.products) ? data.products[0] : data?.products
    const brand = p?.brands ? (Array.isArray(p.brands) ? p.brands[0] : p.brands) : null
    return {
      listing_uuid: data?.uuid,
      product_uuid: data?.product_uuid,
      name: p?.name ?? '—',
      sku: p?.sku ?? null,
      slug: p?.slug ?? null,
      thumbnail_url: p?.thumbnail_url ?? null,
      category_path_string: p?.category_path_string ?? null,
      brand_name: brand?.brand_name ?? null,
      price: Number(data?.price),
      discount_price: data?.discount_price != null ? Number(data?.discount_price) : null,
      currency: data?.currency,
      stock_quantity: data?.stock_quantity,
      status: data?.status,
      condition: data?.condition,
      sold_count: data?.sold_count,
      moderation_status: (p?.moderation_status as string) ?? 'approved',
      created_at: data?.created_at,
      updated_at: data?.updated_at ?? undefined,
      images_url: [],
      products: data?.products,
      brand_uuid: brand?.uuid,
      brand_slug: brand?.slug
    }

  } catch (e) {
    console.log('Error fetching lising:', e)
  }

}

function slugify(name: string): string {
  return (
    name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) ||
    'item'
  ) + '-' + Math.random().toString(36).slice(2, 7)
}

type SpecNodeLike = { key: string; label: string; type: string; required: boolean; options?: string[]; children?: SpecNodeLike[] }

function normalizeSchemaForServer(raw: unknown): SpecNodeLike[] {
  if (!raw) return []
  if (Array.isArray(raw)) return raw as SpecNodeLike[]
  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.attribute_groups)) return []
  return (obj.attribute_groups as Array<{ group_name?: string; attributes?: SpecNodeLike[] }>)
    .flatMap(g => g.attributes ?? [])
}

function generateDescription(schema: SpecNodeLike[], specs: Record<string, unknown>, prefix = ''): string {
  const parts: string[] = []
  for (const node of schema) {
    const fullKey = prefix ? `${prefix}.${node.key}` : node.key
    if (node.type === 'group' && node.children?.length) {
      const child = generateDescription(node.children, specs, fullKey)
      if (child) parts.push(child)
    } else {
      const val = specs[fullKey]
      if (val === undefined || val === null || val === '' || val === false) continue
      parts.push(val === true ? `${node.label}: ✓` : `${node.label}: ${val}`)
    }
  }
  return parts.join(' • ')
}

/** Spec schema lineage from storefront_categories (+ linked global category ancestors). */
export async function fetchStorefrontCategoryLineageSpecs(catUuid: string) {
  const supabase = await createClient()

  const { data: cat } = await supabase
    .from('storefront_categories')
    .select('path, spec_schema, global_categories_uuid')
    .eq('uuid', catUuid)
    .single()

  if (!cat?.path) return []

  const pathStr = cat.path as string
  const pathParts = pathStr.split('.')
  const ancestorPaths = pathParts.map((_, i) => pathParts.slice(0, i + 1).join('.'))

  const sfPromise = supabase
    .from('storefront_categories')
    .select('spec_schema, level, cat_name')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .in('path', ancestorPaths as any)
    .order('level')

  const globalPromise = cat.global_categories_uuid
    ? supabase
        .from('categories')
        .select('path, spec_schema, level, cat_name')
        .eq('uuid', cat.global_categories_uuid)
        .single()
        .then(async ({ data: globalCat }) => {
          if (!globalCat?.path) return []
          const gPath = globalCat.path as string
          const gParts = gPath.split('.')
          const gAncestorPaths = gParts.map((_, i) => gParts.slice(0, i + 1).join('.'))
          const { data } = await supabase
            .from('categories')
            .select('spec_schema, level, cat_name')
            .in('path', gAncestorPaths)
            .order('level')
          return data ?? []
        })
    : Promise.resolve([])

  const [sfRes, globalAncestors] = await Promise.all([sfPromise, globalPromise])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return [...(globalAncestors as any[]), ...(sfRes.data ?? [])]
}

/**
 * Add a product to the storefront's catalogue.
 * Supports: category_source ('platform'|'storefront'), tags, specs, image uploads.
 * If `existing_product_uuid` is provided, creates a new listing on an existing canonical product.
 * Otherwise authors a new canonical product (gated by RLS + governance grant) and creates the listing.
 */
export async function createListing(formData: FormData) {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) throw new Error('No storefront for current user')

  const existingProductUuid = (formData.get('existing_product_uuid') as string) || null
  const name = (formData.get('name') as string) || ''
  const slug_raw = (formData.get('slug') as string) || ''
  const category_uuid = (formData.get('category_uuid') as string) || null
  const category_source = ((formData.get('category_source') as string) || 'platform') as 'platform' | 'storefront'
  const brand_uuid = (formData.get('brand_uuid') as string) || null
  const price = parseFloat(formData.get('price') as string)
  const discount_raw = formData.get('discount_price') as string | null
  const discount_price = discount_raw ? parseFloat(discount_raw) : null
  const currency = (formData.get('currency') as string) || 'MNT'
  const stock_quantity = parseInt(formData.get('stock_quantity') as string) || 0
  const condition = ((formData.get('condition') as string) || 'new') as ListingCondition
  const description_override = (formData.get('description') as string) || null
  const warranty_raw = formData.get('warranty_months') as string | null
  const warranty_months = warranty_raw ? parseInt(warranty_raw) : null
  const tags_raw = formData.get('tags') as string | null
  const specs_raw = formData.get('specs') as string | null
  const thumbnail_index_raw = formData.get('thumbnail_index') as string | null
  const sku = formData.get('sku') as string | null

  const tags: string[] = tags_raw ? JSON.parse(tags_raw) : []
  const specs: Record<string, unknown> = specs_raw ? JSON.parse(specs_raw) : {}

  if (!Number.isFinite(price) || price < 0) throw new Error('Valid price required')

  let productUuid = existingProductUuid

  if (!productUuid) {
    if (!name) throw new Error('Product name required')
    if (!category_uuid) throw new Error('Category required')

    // Resolve category path from correct table
    let category_path: string | null = null
    let category_path_string: string | null = null

    if (category_source === 'storefront') {
      const { data: cat } = await supabase
        .from('storefront_categories')
        .select('path, path_string')
        .eq('uuid', category_uuid)
        .single()
      category_path = (cat?.path as string) ?? null
      category_path_string = cat?.path_string ?? null
    } else {
      const { data: cat } = await supabase
        .from('categories')
        .select('path, path_string')
        .eq('uuid', category_uuid)
        .single()
      category_path = (cat?.path as string) ?? null
      category_path_string = cat?.path_string ?? null
    }

    // Build description from spec schema + filled specs
    let description: string | null = description_override
    if (category_uuid && Object.keys(specs).length > 0) {
      let ancestors: { spec_schema: unknown }[] = []
      if (category_source === 'storefront') {
        ancestors = await fetchStorefrontCategoryLineageSpecs(category_uuid)
      } else {
        const { data: cat } = await supabase.from('categories').select('path').eq('uuid', category_uuid).single()
        if (cat?.path) {
          const pathParts = (cat.path as string).split('.')
          const ancestorPaths = pathParts.map((_, i) => pathParts.slice(0, i + 1).join('.'))
          const { data } = await supabase.from('categories').select('spec_schema, level, cat_name').in('path', ancestorPaths).order('level')
          ancestors = data ?? []
        }
      }
      const mergedSchema = ancestors
        .flatMap(a => normalizeSchemaForServer(a.spec_schema))
        .reduce((acc: SpecNodeLike[], node) => {
          if (!acc.find(n => n.key === node.key)) acc.push(node)
          return acc
        }, [])
      const desc = generateDescription(mergedSchema, specs)
      if (desc) description = desc
    }

    // Upload images to store_fronts_products_images bucket
    const newProductUuid = crypto.randomUUID()
    const imageFiles = formData.getAll('images') as File[]
    const uploadedUrls: string[] = []

    for (const file of imageFiles) {
      if (!file || file.size === 0) continue
      const ext = file.name.split('.').pop() || 'jpg'
      const filePath = `listings/${newProductUuid}/${Date.now()}-${Math.random().toString(36).slice(7)}.${ext}`
      const { error: uploadErr } = await supabase.storage
        .from('store_fronts_products_images')
        .upload(filePath, file, { upsert: true })
      if (!uploadErr) {
        const { data: { publicUrl } } = supabase.storage
          .from('store_fronts_products_images')
          .getPublicUrl(filePath)
        uploadedUrls.push(publicUrl)
      }
    }

    const thumbnailUrl = thumbnail_index_raw !== null
      ? (uploadedUrls[parseInt(thumbnail_index_raw)] ?? null)
      : null

    const { error: prodErr } = await supabase
      .from('products')
      .insert({
        uuid: newProductUuid,
        name,
        slug: slug_raw || slugify(name),
        base_price: price,
        discount_price,
        currency_text: currency,
        stock_quantity,
        brand_uuid,
        sku: sku,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        category_path: (category_path as any) ?? null,
        category_path_string: category_path_string ?? null,
        specs,
        description,
        tags: tags.length > 0 ? tags : null,
        thumbnail_url: thumbnailUrl,
        images_url: uploadedUrls.length > 0 ? uploadedUrls : null,
        created_by_entity_type: 'store_front',
        created_by_storefront_uuid: sf.uuid,
      })
    if (prodErr) throw new Error(prodErr.message)
    productUuid = newProductUuid
  }

  const { data: listing, error: listErr } = await supabase
    .from('listings')
    .insert({
      product_uuid: productUuid,
      entity_type: 'store_front',
      storefront_uuid: sf.uuid,
      price,
      discount_price,
      currency,
      stock_quantity,
      condition,
      description: description_override,
      warranty_months,
      status: 'draft',
    })
    .select('*')
    .single()

  if (listErr) throw new Error(listErr.message)

  await supabase
    .from('products')
    .update({ listing_uuid: listing?.uuid })
    .eq('uuid', productUuid)

  const { data: full, error: fetchErr } = await supabase
    .from('listings')
    .select(`
      uuid, product_uuid, price, discount_price, currency, stock_quantity,
      status, condition, sold_count, created_at, updated_at,
      products!inner (
        name, sku, thumbnail_url, slug, category_path_string, moderation_status, brand_uuid,
        brands ( brand_name, uuid, slug )
      )
    `)
    .eq('uuid', listing!.uuid)
    .single()

  if (fetchErr || !full) throw new Error(fetchErr?.message ?? 'Failed to fetch created listing')

  const _p = Array.isArray(full.products) ? full.products[0] : full.products
  const _brand = _p?.brands ? (Array.isArray(_p.brands) ? _p.brands[0] : _p.brands) : null

  revalidatePath('/dashboard')
  return {
    listing_uuid: full.uuid,
    product_uuid: full.product_uuid,
    name: _p?.name ?? '—',
    sku: _p?.sku ?? null,
    slug: _p?.slug ?? null,
    thumbnail_url: _p?.thumbnail_url ?? null,
    category_path_string: _p?.category_path_string ?? null,
    brand_name: _brand?.brand_name ?? null,
    price: Number(full.price),
    discount_price: full.discount_price != null ? Number(full.discount_price) : null,
    currency: full.currency,
    stock_quantity: full.stock_quantity,
    status: full.status,
    condition: full.condition,
    sold_count: full.sold_count,
    moderation_status: (_p?.moderation_status as string) ?? 'approved',
    created_at: full.created_at,
    updated_at: full.updated_at ?? undefined,
    images_url: [],
    products: full['products'],
    brand_uuid: _brand?.uuid,
    brand_slug: _brand?.slug,
  } as MyListing
}

export async function updateListing(formData: FormData) {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) throw new Error('No storefront for current user')

  const uuid = formData.get('uuid') as string
  if (!uuid) throw new Error('Listing uuid required')

  const patch: Database['public']['Tables']['listings']['Update'] = {}
  if (formData.get('price') != null) patch.price = parseFloat(formData.get('price') as string)
  if (formData.get('discount_price') != null) {
    const d = formData.get('discount_price') as string
    patch.discount_price = d ? parseFloat(d) : null
  }
  if (formData.get('stock_quantity') != null) patch.stock_quantity = parseInt(formData.get('stock_quantity') as string) || 0
  if (formData.get('status') != null) patch.status = formData.get('status') as ListingStatus
  if (formData.get('condition') != null) patch.condition = formData.get('condition') as ListingCondition
  if (formData.get('description') != null) patch.description = (formData.get('description') as string) || null

  const { error } = await supabase
    .from('listings')
    .update(patch)
    .eq('uuid', uuid)
    .eq('storefront_uuid', sf.uuid)

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard')
}

export async function setListingStatus(uuid: string, status: ListingStatus) {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) throw new Error('No storefront for current user')

  const { error } = await supabase
    .from('listings')
    .update({ status })
    .eq('uuid', uuid)
    .eq('storefront_uuid', sf.uuid)

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard')
}

export async function deleteListing(uuid: string, productUuid: string) {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) throw new Error('No storefront for current user')

  const { error } = await supabase
    .from('listings')
    .delete()
    .eq('uuid', uuid)
    .eq('storefront_uuid', sf.uuid)

  const { error: productDeleteError } = await supabase
    .from('products')
    .delete()
    .eq('uuid', productUuid)


  if (error || productDeleteError) throw new Error(error?.message || productDeleteError?.message)
  revalidatePath('/dashboard')
}

/** Orders that contain at least one item sold by this storefront. */
export async function fetchMyOrders() {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) return []

  const { data, error } = await supabase
    .from('order_items')
    .select(`
      uuid, order_uuid, quantity, unit_price, line_total, snapshot_name, snapshot_thumbnail_url, created_at,
      orders ( uuid, status, grand_total, currency, created_at, user_uuid )
    `)
    .eq('seller_storefront_uuid', sf.uuid)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

/** Deliveries routed through the central platform module for this storefront's sales. */
export async function fetchMyDeliveries() {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) return []

  const { data, error } = await supabase
    .from('deliveries')
    .select('uuid, order_uuid, status, tracking_number, recipient_name, recipient_phone, fee, scheduled_for, delivered_at, created_at')
    .eq('seller_storefront_uuid', sf.uuid)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

/** Bird's-eye stats for the storefront dashboard home. */
export async function fetchStorefrontStats() {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) {
    return { listings: 0, active: 0, outOfStock: 0, lowStock: 0, orders: 0, revenue: 0, pendingDeliveries: 0 }
  }

  const [listingsRes, itemsRes, deliveriesRes] = await Promise.all([
    supabase.from('listings').select('status, stock_quantity').eq('storefront_uuid', sf.uuid),
    supabase.from('order_items').select('line_total').eq('seller_storefront_uuid', sf.uuid),
    supabase.from('deliveries').select('status').eq('seller_storefront_uuid', sf.uuid),
  ])

  const listings = listingsRes.data ?? []
  const items = itemsRes.data ?? []
  const deliveries = deliveriesRes.data ?? []

  return {
    listings: listings.length,
    active: listings.filter(l => l.status === 'active').length,
    outOfStock: listings.filter(l => l.stock_quantity === 0).length,
    lowStock: listings.filter(l => l.stock_quantity > 0 && l.stock_quantity <= 5).length,
    orders: items.length,
    revenue: items.reduce((s, i) => s + Number(i.line_total || 0), 0),
    pendingDeliveries: deliveries.filter(d => d.status !== 'delivered' && d.status !== 'cancelled' && d.status !== 'returned').length,
  }
}

/** Category tree the storefront can use: platform catalogue + its own storefront categories. */
export async function fetchCategoryTree() {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()

  const [platformRes, sfRes] = await Promise.all([
    supabase
      .from('categories')
      .select('uuid, cat_name, slug, path_string, level, sort_order, is_platform, spec_schema')
      .eq('is_active', true)
      .order('path_string', { ascending: true }),
    sf
      ? supabase
          .from('storefront_categories')
          .select('uuid, cat_name, slug, path_string, level, sort_order, is_platform, spec_schema, created_by_storefront_uuid')
          .eq('is_active', true)
          .order('path_string', { ascending: true })
      : Promise.resolve({ data: [], error: null }),
  ])

  if (platformRes.error) throw new Error(platformRes.error.message)

  const platform = (platformRes.data ?? []).map(c => ({ ...c, category_source: 'platform' as const }))
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const storefront = ((sfRes as any).data ?? []).map((c: any) => ({ ...c, category_source: 'storefront' as const }))

  return [...platform, ...storefront]
}

export type StaffMember = {
  uuid: string
  user_uuid: string | null
  role_key: string | null
  is_active: boolean
  created_at: string | null
  name: string | null
  login_name: string | null
}

/** Staff (members) of the current storefront. */
export async function fetchStaff(): Promise<StaffMember[]> {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) return []

  const { data: members } = await supabase
    .from('storefront_members')
    .select('uuid, user_uuid, role_key, is_active, created_at')
    .eq('storefront_uuid', sf.uuid)
    .order('created_at', { ascending: true })

  const rows = members ?? []
  const ids = rows.map(m => m.user_uuid).filter(Boolean) as string[]
  let profiles: Record<string, { name: string | null; login_name: string }> = {}
  if (ids.length) {
    const { data: profs } = await supabase
      .from('profiles')
      .select('uuid, name, login_name')
      .in('uuid', ids)
    profiles = Object.fromEntries((profs ?? []).map(p => [p.uuid, { name: p.name, login_name: p.login_name }]))
  }

  return rows.map(m => ({
    uuid: m.uuid,
    user_uuid: m.user_uuid,
    role_key: m.role_key,
    is_active: m.is_active ?? true,
    created_at: m.created_at,
    name: m.user_uuid ? (profiles[m.user_uuid]?.name ?? null) : null,
    login_name: m.user_uuid ? (profiles[m.user_uuid]?.login_name ?? null) : null,
  }))
}

export async function setStaffActive(uuid: string, isActive: boolean) {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) throw new Error('No storefront for current user')
  const { error } = await supabase
    .from('storefront_members')
    .update({ is_active: isActive })
    .eq('uuid', uuid)
    .eq('storefront_uuid', sf.uuid)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard')
}

/** Update the public-facing storefront profile. */
export async function updateStorefrontProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data: member } = await supabase
    .from('storefront_members')
    .select('storefront_uuid')
    .eq('user_uuid', user.id)
    .eq('is_active', true)
    .maybeSingle()
  if (!member?.storefront_uuid) throw new Error('No storefront for current user')

  const patch: Database['public']['Tables']['store_front']['Update'] = {}
  if (formData.get('store_name') != null) patch.store_name = (formData.get('store_name') as string) || null
  if (formData.get('business_name') != null) patch.business_name = (formData.get('business_name') as string) || null
  if (formData.get('contact') != null) patch.contact = (formData.get('contact') as string) || null
  if (formData.get('email') != null) patch.email = (formData.get('email') as string) || null
  if (formData.get('website_url') != null) patch.website_url = (formData.get('website_url') as string) || null
  if (formData.get('thumbnail_url') != null) patch.thumbnail_url = (formData.get('thumbnail_url') as string) || null
  if (formData.get('banner_url') != null) patch.banner_url = (formData.get('banner_url') as string) || null
  if (formData.get('tagline') != null) patch.tagline = (formData.get('tagline') as string) || null
  if (formData.get('description') != null) patch.description = (formData.get('description') as string) || null
  if (formData.get('intro_video_url') != null) patch.intro_video_url = (formData.get('intro_video_url') as string) || null

  console.log(patch)
  const { error } = await supabase
    .from('store_front')
    .update(patch)
    .eq('uuid', member.storefront_uuid)
  if (error) throw new Error(error.message)
  revalidatePath('/dashboard')
}

/** Upload a storefront branding asset (pfp/banner/video) to the storefront_assets bucket. */
export async function uploadStorefrontAsset(formData: FormData): Promise<{ url: string }> {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) throw new Error('No storefront for current user')

  const file = formData.get('file') as File
  const assetType = (formData.get('asset_type') as string) || 'misc'
  if (!file || file.size === 0) throw new Error('No file provided')

  const ext = file.name.split('.').pop() || 'bin'
  const filePath = `${sf.uuid}/${assetType}/${Date.now()}.${ext}`

  const { error: uploadErr } = await supabase.storage
    .from('storefront_assets')
    .upload(filePath, file, { upsert: true })
  if (uploadErr) throw new Error(uploadErr.message)

  const { data: { publicUrl } } = supabase.storage
    .from('storefront_assets')
    .getPublicUrl(filePath)

  return { url: publicUrl }
}

/** Extend the platform catalogue under a granted subtree (PIM inheritance). */
export async function extendCategory(formData: FormData) {
  const supabase = await createClient()
  const sf = await getCurrentStorefront()
  if (!sf) throw new Error('No storefront for current user')

  const cat_name = formData.get('cat_name') as string
  const parent_uuid = formData.get('parent_uuid') as string
  const slugLeaf = (formData.get('slug') as string) || slugify(cat_name)

  if (!cat_name || !parent_uuid) throw new Error('Name and parent required')

  const { data: parent } = await supabase
    .from('categories')
    .select('path, path_string, level')
    .eq('uuid', parent_uuid)
    .single()
  if (!parent?.path) throw new Error('Parent category not found')

  const path = `${parent.path as string}.${slugLeaf}`
  const path_string = parent.path_string ? `${parent.path_string}.${cat_name}` : cat_name

  const { error } = await supabase
    .from('categories')
    .insert({
      cat_name,
      slug: path.replace(/\./g, '-'),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      path: path as any,
      path_string,
      level: (parent.level ?? 0) + 1,
      is_platform: false,
      created_by_storefront_uuid: sf.uuid,
    })

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard')
}

export async function getProductImages(productId: string) {

  const supabase = await createClient()

  const { data: files } = await supabase.storage
    .from('store_fronts_products_images')
    .list(`listings/${productId}`)
  
  if (!files || files.length === 0) {
    return []
  }

  // Convert file metadata to public URLs
  const urls = files.map(file => {
    const { data: { publicUrl } } = supabase.storage
      .from('store_fronts_products_images')
      .getPublicUrl(`listings/${productId}/${file.name}`)
    return publicUrl
  })
  
  return urls
}

export async function createProductImage(formData: FormData) {

  const supabase = await createClient()

  // Extract image data from FormData
  const imageType = formData.get('imageType') as 'thumbnail' | 'gallery'
  const productId = formData.get('productId') as string
  const imageUrl = formData.get('imageUrl') as string | null
  const imageFile = formData.get('imageFile') as File | null

  let finalImageUrl: string | null = null
  
    // If file is provided, upload to Supabase Storage
    const fileExt = imageFile?.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    const filePath = `listings/${productId}/${fileName}`
    
    // Upload file to Supabase Storage bucket 'products'
    try {

      const { data: uploadData, error: uploadError } = await supabase.storage
      .from('store_fronts_products_images')
      .upload(filePath, imageFile!, { 
        upsert: true
      })
    
      if (uploadError) {
        console.error('Error uploading image:', uploadError)
        throw new Error(`Failed to upload image: ${uploadError.message}`)
      }
    } catch (error) {
      console.error('Error uploading image:', error)
      throw new Error(`Failed to upload image: ${error}`)
    }
    
    // Get public URL for the uploaded file
    const { data: { publicUrl } } = supabase.storage
      .from('store_fronts_products_images')
      .getPublicUrl(filePath)
    
    finalImageUrl = publicUrl
  
  if (!finalImageUrl) {
    throw new Error('No image URL or file provided')
  }

  const { data: product } = await supabase
    .from('products')
    .select('images_url')
    .eq('uuid', productId)
    .single()
  
  const currentImages = product?.images_url || []
  const updatedImages = [...currentImages, finalImageUrl]
  
  const { error: updateError } = await supabase
    .from('products')
    .update({ images_url: updatedImages })
    .eq('uuid', productId)
  
  if (updateError) {
    console.error('Error updating product gallery:', updateError)
    throw new Error(`Failed to update product gallery: ${updateError.message}`)
  }
  
  revalidatePath('/dashboard')
  return { success: true, imageUrl: finalImageUrl }
}

export async function selectThumbnail(formData: FormData) {

  const imageType = formData.get('imageType') as 'thumbnail' | 'gallery'
  const productId = formData.get('productId') as string
  const imageUrl = formData.get('imageUrl') as string | null
  const imageFile = formData.get('imageFile') as File | null
  const supabase = await createClient()

  try {
    const { data: product } = await supabase
    .from('products')
    .update({
      thumbnail_url: imageUrl,
    })
    .eq('uuid', productId)
    .select('*')
    .single()

    return { status: true, product: product }
  } catch (e) {
    return { status: false }
  }
}

export async function updateProduct(formData: FormData) {
  const supabase = await createClient()

  const productBefore = JSON.parse(formData.get('productBefore') as string) as MyListing
  console.log(productBefore)
  const id = formData.get('product_uuid') as string
  const listingId = formData.get('listing_uuid') as string
  const name = formData.get('name') as string
  const sku = formData.get('sku') as string
  const slug = formData.get('slug') as string
  const base_price = formData.get('base_price') as string
  const discount_price = formData.get('discount_price') as string | null
  const currency_text = formData.get('currency_text') as string | null
  const stock_quantity = formData.get('stock_quantity') as string
  const brand_uuid = (formData.get('brand_uuid') as string) || null
  const brand_uuidChange = (formData.get('brand_uuidChange') as string) || null
  const remove_brand = (formData.get('remove_brand') as string) || null
  const condition = (formData.get('condition') as string) || null
  
  // Check if any values changed
  const hasChanges = 
    name !== productBefore.name ||
    sku !== productBefore.sku ||
    slug !== productBefore.slug ||
    parseFloat(base_price) !== productBefore.price ||
    (discount_price ? parseFloat(discount_price) : null) !== productBefore.discount_price ||
    currency_text !== productBefore.currency ||
    parseInt(stock_quantity) !== productBefore.stock_quantity ||
    brand_uuid !== productBefore.brand_uuid ||
    brand_uuidChange !== brand_uuid ||
    condition !== productBefore.condition

    if (!hasChanges) {
    return 
  }

  try {
    const [productResult, listingResult] = await Promise.all([
      supabase
        .from('products')
        .update({
          name: name,
          sku: sku,
          slug: slug,
          base_price: parseFloat(base_price),
          discount_price: discount_price ? parseFloat(discount_price) : null,
          currency_text: currency_text,
          stock_quantity: parseInt(stock_quantity),
          brand_uuid: remove_brand === 'true' ? null : brand_uuidChange !== null ? brand_uuidChange : productBefore.brand_uuid,
        })
        .eq('uuid', id)
        .select(`
          *,
          brands!inner (
            brand_name,
            slug,
            logo_url
          )
        `)
        .maybeSingle(),

      supabase
        .from('listings')
        .update({
          price: parseFloat(base_price),
          discount_price: discount_price ? parseFloat(discount_price) : null,
          currency: currency_text,
          stock_quantity: parseInt(stock_quantity),
          condition: condition
        })
        .eq('uuid', listingId)
        .select(`*`)
        .maybeSingle()
    ])

    if (productResult.error) {
      console.error('Product update error:', productResult.error)
      throw new Error(`Failed to update product: ${productResult.error.message}`)
    }

    if (listingResult.error) {
      console.error('Listing update error:', listingResult.error)
      throw new Error(`Failed to update listing: ${listingResult.error.message}`)
    }

    console.log('Product updated successfully:', productResult.data)
    console.log('Listing updated successfully:', listingResult.data)
    
    revalidatePath('/dashboard')
    return listingResult.data
  } catch (e) {
    console.error('Error updating product:', e)
    throw e
  }
}

export async function fetchBrands() {
  const supabase = await createClient()

  try {
    const [brandRes, linkRes] = await Promise.all([
      supabase.from("brands").select("*").order("brand_name"),
      supabase.from("brand_categories").select("brand_id, category_id"),
    ])
    return { data: brandRes.data || [], links: linkRes.data || [] }
  } catch (e) {
    if (e) throw new Error(e as string)
  }

  revalidatePath('/dashboard')
}