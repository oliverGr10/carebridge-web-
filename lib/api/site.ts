import { apiClient } from "@/lib/api/client"

export type BannerAudience = "web" | "app" | "ambos"

export type Banner = {
  id: string
  image_url: string
  title: string | null
  link_url: string | null
  is_active: boolean
  sort_order: number
  audience: BannerAudience
}

export type CreateBannerInput = {
  image_url: string
  title?: string | null
  link_url?: string | null
  is_active?: boolean
  sort_order?: number
  audience?: BannerAudience
}

export type Story = {
  id: string
  image_url: string
  description: string
  is_active: boolean
  sort_order: number
}

export type CreateStoryInput = {
  image_url: string
  description: string
  is_active?: boolean
  sort_order?: number
}

export type WebService = {
  id: string
  title: string
  description: string
  image_url: string | null
  is_active: boolean
  sort_order: number
}

export type CreateWebServiceInput = {
  title: string
  description: string
  image_url?: string | null
  is_active?: boolean
  sort_order?: number
}

export type Testimonial = {
  id: string
  name: string
  position: string | null
  company: string | null
  content: string
  image_url: string | null
  is_active: boolean
  sort_order: number
}

export type CreateTestimonialInput = {
  name: string
  position?: string | null
  company?: string | null
  content: string
  image_url?: string | null
  is_active?: boolean
  sort_order?: number
}

export type BlogPost = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  image_url: string | null
  is_active: boolean
  published_at: string | null
  created_at: string
}

export type CreateBlogPostInput = {
  title: string
  slug?: string | null
  excerpt?: string | null
  content: string
  image_url?: string | null
  is_active?: boolean
  is_published?: boolean
}

export type BlogCommentStatus = "pendiente" | "aprobado" | "rechazado"

export type BlogComment = {
  id: string
  blog_post_id: string
  name: string
  email: string
  content: string
  status: BlogCommentStatus
  created_at: string
}

export type ContactLeadStatus = "nuevo" | "contactado" | "descartado"

export type ContactLead = {
  id: string
  name: string
  phone: string | null
  email: string | null
  message: string
  status: ContactLeadStatus
  created_at: string
}

export type LegalDocType = "terms_and_conditions" | "privacy_policy"

export type LegalDocVersion = {
  id: string
  version_number: number
  content: string
  is_published: boolean
  published_at: string | null
  created_at: string
}

export type SiteSetting = {
  key: string
  value: string
}

export const siteApi = {
  uploadImage: (file: File) =>
    apiClient.upload<{ url: string }>("/site/uploads/image", file),

  // Banners
  listBanners: () => apiClient.get<Banner[]>("/site/banners"),
  createBanner: (input: CreateBannerInput) =>
    apiClient.post<Banner>("/site/banners", input),
  updateBanner: (id: string, input: Partial<CreateBannerInput>) =>
    apiClient.patch<Banner>(`/site/banners/${id}`, input),
  deleteBanner: (id: string) => apiClient.delete<void>(`/site/banners/${id}`),

  // Historias
  listStories: () => apiClient.get<Story[]>("/site/stories"),
  createStory: (input: CreateStoryInput) =>
    apiClient.post<Story>("/site/stories", input),
  updateStory: (id: string, input: Partial<CreateStoryInput>) =>
    apiClient.patch<Story>(`/site/stories/${id}`, input),
  deleteStory: (id: string) => apiClient.delete<void>(`/site/stories/${id}`),

  // Nuestros servicios (web)
  listWebServices: () => apiClient.get<WebService[]>("/site/web-services"),
  createWebService: (input: CreateWebServiceInput) =>
    apiClient.post<WebService>("/site/web-services", input),
  updateWebService: (id: string, input: Partial<CreateWebServiceInput>) =>
    apiClient.patch<WebService>(`/site/web-services/${id}`, input),
  deleteWebService: (id: string) =>
    apiClient.delete<void>(`/site/web-services/${id}`),

  // Testimonios
  listTestimonials: () => apiClient.get<Testimonial[]>("/site/testimonials"),
  createTestimonial: (input: CreateTestimonialInput) =>
    apiClient.post<Testimonial>("/site/testimonials", input),
  updateTestimonial: (id: string, input: Partial<CreateTestimonialInput>) =>
    apiClient.patch<Testimonial>(`/site/testimonials/${id}`, input),
  deleteTestimonial: (id: string) =>
    apiClient.delete<void>(`/site/testimonials/${id}`),

  // Blog
  listBlogPosts: () => apiClient.get<BlogPost[]>("/site/blog-posts"),
  createBlogPost: (input: CreateBlogPostInput) =>
    apiClient.post<BlogPost>("/site/blog-posts", input),
  updateBlogPost: (id: string, input: Partial<CreateBlogPostInput>) =>
    apiClient.patch<BlogPost>(`/site/blog-posts/${id}`, input),
  deleteBlogPost: (id: string) => apiClient.delete<void>(`/site/blog-posts/${id}`),
  listBlogComments: (postId?: string) =>
    apiClient.get<BlogComment[]>(
      postId ? `/site/blog-comments?post_id=${postId}` : "/site/blog-comments"
    ),
  updateBlogCommentStatus: (id: string, status: BlogCommentStatus) =>
    apiClient.patch<BlogComment>(`/site/blog-comments/${id}`, { status }),

  // Formulario de contacto
  listContactLeads: () => apiClient.get<ContactLead[]>("/site/contact-leads"),
  updateContactLead: (id: string, status: ContactLeadStatus) =>
    apiClient.patch<ContactLead>(`/site/contact-leads/${id}`, { status }),

  // Documentos legales (versionados)
  listLegalVersions: (type: LegalDocType) =>
    apiClient.get<LegalDocVersion[]>(`/site/legal/${type}`),
  createLegalVersion: (type: LegalDocType, content: string) =>
    apiClient.post<LegalDocVersion>(`/site/legal/${type}`, { content }),

  // Configuración
  listSettings: () => apiClient.get<SiteSetting[]>("/site/settings"),
  updateSettings: (settings: Record<string, string>) =>
    apiClient.put<SiteSetting[]>("/site/settings", { settings }),
}
