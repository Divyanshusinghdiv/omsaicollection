import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { 
  Plus, 
  Edit, 
  Trash2, 
  LogOut, 
  Package, 
  Tags, 
  Image, 
  Search,
  CheckCircle,
  ShoppingBag,
  User,
  MapPin,
  Phone,
  Mail,
  Calendar,
  IndianRupee
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Product, Category, Banner } from "@shared/schema";
import { SIZES, COLORS } from "@/lib/constants";

export default function Admin() {
  // All hooks must be called in the same order every render
  const [, setLocation] = useLocation();
  const { adminUser, isAuthenticated, isLoading, logout } = useAdminAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State hooks
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isBannerDialogOpen, setIsBannerDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showImageGallery, setShowImageGallery] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [productImageUrls, setProductImageUrls] = useState<string[]>([""]);

  // Query hooks - must always be called
  const { data: products, isLoading: loadingProducts } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: isAuthenticated, // Only run when authenticated
  });

  const { data: categories, isLoading: loadingCategories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    enabled: isAuthenticated,
  });

  const { data: banners, isLoading: loadingBanners } = useQuery<Banner[]>({
    queryKey: ["/api/banners"],
    enabled: isAuthenticated,
  });

  const { data: orders, isLoading: loadingOrders } = useQuery<any[]>({
    queryKey: ["/api/orders"],
    enabled: isAuthenticated,
  });

  const { data: availableImages } = useQuery<string[]>({
    queryKey: ["/api/images/products"],
    enabled: isAuthenticated,
  });

  // Mutation hooks
  const createProductMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/products", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setIsProductDialogOpen(false);
      setEditingProduct(null);
      toast({ title: "Product created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create product", variant: "destructive" });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      await apiRequest("PUT", `/api/products/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setIsProductDialogOpen(false);
      setEditingProduct(null);
      toast({ title: "Product updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update product", variant: "destructive" });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete product", variant: "destructive" });
    },
  });

  // Category mutations
  const createCategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/categories", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      setIsCategoryDialogOpen(false);
      setEditingCategory(null);
      toast({ title: "Category created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create category", variant: "destructive" });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      await apiRequest("PUT", `/api/categories/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      setIsCategoryDialogOpen(false);
      setEditingCategory(null);
      toast({ title: "Category updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update category", variant: "destructive" });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "Category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete category", variant: "destructive" });
    },
  });

  // Banner mutations
  const createBannerMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/banners", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banners"] });
      setIsBannerDialogOpen(false);
      setEditingBanner(null);
      toast({ title: "Banner created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create banner", variant: "destructive" });
    },
  });

  const updateBannerMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      await apiRequest("PUT", `/api/banners/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banners"] });
      setIsBannerDialogOpen(false);
      setEditingBanner(null);
      toast({ title: "Banner updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update banner", variant: "destructive" });
    },
  });

  const deleteBannerMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/banners/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banners"] });
      toast({ title: "Banner deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete banner", variant: "destructive" });
    },
  });

  const seedDefaultBannersMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/banners/seed-defaults", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banners"] });
      toast({ title: "Default banners added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add default banners", variant: "destructive" });
    },
  });

  // Order mutations
  const updateParcelSentMutation = useMutation({
    mutationFn: async ({ id, parcelSent }: { id: string; parcelSent: boolean }) => {
      await apiRequest("PATCH", `/api/orders/${id}/parcel-sent`, { parcelSent });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Parcel status updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update parcel status", variant: "destructive" });
    },
  });

  // Effect hooks
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation("/admin-login");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  // Initialize selected images when dialog opens or editing product changes
  useEffect(() => {
    if (isProductDialogOpen) {
      // Normalize image paths - strip /products/ prefix if present
      const normalizedImages = editingProduct?.images?.map(img => 
        img.startsWith('/products/') ? img.substring(10) : img
      ) || [];
      setSelectedImages(normalizedImages);
      // Initialize productImageUrls with existing images or one empty field
      if (editingProduct?.images && editingProduct.images.length > 0) {
        setProductImageUrls(editingProduct.images);
      } else {
        setProductImageUrls([""]);
      }
      setShowImageGallery(false);
    } else {
      // Reset state when dialog closes
      setSelectedImages([]);
      setProductImageUrls([""]);
      setShowImageGallery(false);
    }
  }, [isProductDialogOpen, editingProduct]);

  // Early returns after all hooks are called
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{background: 'linear-gradient(135deg, hsl(55, 100%, 95%) 0%, hsl(55, 80%, 98%) 100%)'}}>
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-yellow-300 border-t-red-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Handler functions
  const handleLogout = () => {
    logout();
    setLocation("/admin-login");
  };

  const handleProductSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    // Filter out empty image URLs and trim whitespace
    const validImages = productImageUrls
      .map(url => url.trim())
      .filter(url => url !== "");
    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      price: formData.get("price") as string,
      originalPrice: formData.get("originalPrice") as string,
      categoryId: formData.get("categoryId") as string,
      brand: formData.get("brand") as string,
      images: validImages,
      sizes: Array.from(formData.getAll("sizes")) as string[],
      colors: Array.from(formData.getAll("colors")) as string[],
      inStock: formData.get("inStock") === "on",
      isFeatured: formData.get("isFeatured") === "on",
      isTrending: formData.get("isTrending") === "on",
    };

    if (editingProduct) {
      updateProductMutation.mutate({ id: editingProduct.id, data });
    } else {
      createProductMutation.mutate(data);
    }
  };

  const handleAddImageUrl = () => {
    setProductImageUrls([...productImageUrls, ""]);
  };

  const handleRemoveImageUrl = (index: number) => {
    const newUrls = productImageUrls.filter((_, i) => i !== index);
    // Keep at least one input field
    setProductImageUrls(newUrls.length > 0 ? newUrls : [""]);
  };

  const handleImageUrlChange = (index: number, value: string) => {
    const newUrls = [...productImageUrls];
    newUrls[index] = value;
    setProductImageUrls(newUrls);
  };

  const handleCategorySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      isActive: formData.get("isActive") === "on",
    };

    if (editingCategory) {
      updateCategoryMutation.mutate({ id: editingCategory.id, data });
    } else {
      createCategoryMutation.mutate(data);
    }
  };

  const handleBannerSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      subtitle: formData.get("subtitle") as string,
      imageUrl: formData.get("imageUrl") as string,
      linkUrl: formData.get("linkUrl") as string,
      isActive: formData.get("isActive") === "on",
      order: parseInt(formData.get("order") as string) || 0,
    };

    if (editingBanner) {
      updateBannerMutation.mutate({ id: editingBanner.id, data });
    } else {
      createBannerMutation.mutate(data);
    }
  };

  const handleSeedDefaultBanners = () => {
    seedDefaultBannersMutation.mutate();
  };

  const handleBannerToggle = async (banner: Banner) => {
    updateBannerMutation.mutate({
      id: banner.id,
      data: { ...banner, isActive: !banner.isActive },
    });
  };

  // Filter products
  const filteredProducts = products?.filter(product => {
    const matchesSearch = searchTerm === "" || 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === "all" || product.categoryId === selectedCategory;
    
    return matchesSearch && matchesCategory;
  }) || [];

  return (
    <div className="min-h-screen" style={{background: 'linear-gradient(135deg, hsl(55, 100%, 95%) 0%, hsl(55, 80%, 98%) 100%)'}}>
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-yellow-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                Om Sai Collection
              </Badge>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Welcome, {adminUser?.username}
              </span>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white border border-yellow-200">
            <TabsTrigger value="products" className="flex items-center space-x-2">
              <Package className="w-4 h-4" />
              <span>Products</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center space-x-2">
              <Tags className="w-4 h-4" />
              <span>Categories</span>
            </TabsTrigger>
            <TabsTrigger value="banners" className="flex items-center space-x-2">
              <Image className="w-4 h-4" />
              <span>Banners</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center space-x-2">
              <ShoppingBag className="w-4 h-4" />
              <span>Orders</span>
            </TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-white shadow-sm border border-yellow-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Products</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{products?.length || 0}</div>
                </CardContent>
              </Card>
              
              <Card className="bg-white shadow-sm border border-yellow-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Featured</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">
                    {products?.filter(p => p.isFeatured).length || 0}
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-white shadow-sm border border-yellow-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Trending</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {products?.filter(p => p.isTrending).length || 0}
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-white shadow-sm border border-yellow-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{categories?.length || 0}</div>
                </CardContent>
              </Card>
            </div>

            {/* Products Section */}
            <Card className="bg-white shadow-sm border border-yellow-200">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                  <CardTitle className="text-xl font-semibold text-gray-900">Products</CardTitle>
                  
                  <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
                    {/* Search */}
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 border-yellow-200 focus:border-yellow-400"
                      />
                    </div>
                    
                    {/* Category Filter */}
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-full sm:w-48 border-yellow-200 focus:border-yellow-400">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories?.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    {/* Add Product Button */}
                    <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          onClick={() => setEditingProduct(null)}
                          style={{backgroundColor: 'hsl(0, 84%, 55%)', color: 'white'}}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 45%)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                          className="w-full sm:w-auto"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add Product
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
                          <DialogDescription>
                            {editingProduct ? "Update product information" : "Create a new product for your store"}
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleProductSubmit} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="name">Product Name</Label>
                              <Input
                                id="name"
                                name="name"
                                required
                                defaultValue={editingProduct?.name}
                                className="border-yellow-200 focus:border-yellow-400"
                              />
                            </div>
                            <div>
                              <Label htmlFor="brand">Brand</Label>
                              <Input
                                id="brand"
                                name="brand"
                                defaultValue={editingProduct?.brand || "Om Sai Collection"}
                                className="border-yellow-200 focus:border-yellow-400"
                              />
                            </div>
                          </div>

                          <div>
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                              id="description"
                              name="description"
                              rows={3}
                              defaultValue={editingProduct?.description || ""}
                              className="border-yellow-200 focus:border-yellow-400"
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <Label htmlFor="price">Price (₹)</Label>
                              <Input
                                id="price"
                                name="price"
                                type="number"
                                required
                                defaultValue={editingProduct?.price}
                                className="border-yellow-200 focus:border-yellow-400"
                              />
                            </div>
                            <div>
                              <Label htmlFor="originalPrice">Original Price (₹)</Label>
                              <Input
                                id="originalPrice"
                                name="originalPrice"
                                type="number"
                                defaultValue={editingProduct?.originalPrice || undefined}
                                className="border-yellow-200 focus:border-yellow-400"
                              />
                            </div>
                            <div>
                              <Label htmlFor="categoryId">Category</Label>
                              <Select name="categoryId" defaultValue={editingProduct?.categoryId || undefined}>
                                <SelectTrigger className="border-yellow-200 focus:border-yellow-400">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                  {categories?.map((category) => (
                                    <SelectItem key={category.id} value={category.id}>
                                      {category.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Label>Product Images (Paste Internet Links)</Label>
                              <Button
                                type="button"
                                onClick={handleAddImageUrl}
                                size="sm"
                                variant="outline"
                                className="text-xs border-yellow-400 text-yellow-700 hover:bg-yellow-50"
                                data-testid="button-add-image"
                              >
                                <Plus className="w-3 h-3 mr-1" />
                                Add Image
                              </Button>
                            </div>
                            <p className="text-xs text-gray-500">
                              Paste image URLs from the internet (e.g., https://example.com/image.jpg)
                            </p>
                            <div className="space-y-3">
                              {productImageUrls.map((url, index) => (
                                <div key={index} className="flex gap-2 items-start">
                                  <div className="flex-1 space-y-2">
                                    <div className="flex gap-2">
                                      <Input
                                        type="text"
                                        value={url}
                                        onChange={(e) => handleImageUrlChange(index, e.target.value)}
                                        placeholder={`Image URL ${index + 1} (https://example.com/image.jpg)`}
                                        className="border-yellow-200 focus:border-yellow-400"
                                        data-testid={`input-image-url-${index}`}
                                      />
                                      {productImageUrls.length > 1 && (
                                        <Button
                                          type="button"
                                          onClick={() => handleRemoveImageUrl(index)}
                                          size="sm"
                                          variant="destructive"
                                          className="px-3"
                                          data-testid={`button-remove-image-${index}`}
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </Button>
                                      )}
                                    </div>
                                    {url && url.trim() !== "" && (
                                      <div className="relative w-24 h-24 border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                                        <img
                                          src={url}
                                          alt={`Preview ${index + 1}`}
                                          className="w-full h-full object-cover"
                                          onError={(e) => {
                                            e.currentTarget.src = "";
                                            e.currentTarget.style.display = "none";
                                            const parent = e.currentTarget.parentElement;
                                            if (parent) {
                                              parent.innerHTML = '<div class="flex items-center justify-center h-full text-xs text-red-500">Invalid URL</div>';
                                            }
                                          }}
                                          data-testid={`preview-image-${index}`}
                                        />
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <Label>Sizes</Label>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {SIZES.map((size) => (
                                <label key={size} className="flex items-center space-x-2">
                                  <input
                                    type="checkbox"
                                    name="sizes"
                                    value={size}
                                    defaultChecked={editingProduct?.sizes?.includes(size)}
                                  />
                                  <span>{size}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <Label>Colors</Label>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {COLORS.map((color) => (
                                <label key={color.name} className="flex items-center space-x-2">
                                  <input
                                    type="checkbox"
                                    name="colors"
                                    value={color.value}
                                    defaultChecked={editingProduct?.colors?.includes(color.value)}
                                  />
                                  <span>{color.name}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          <div className="flex space-x-4">
                            <label className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                name="isFeatured"
                                defaultChecked={editingProduct?.isFeatured || false}
                              />
                              <span>Featured</span>
                            </label>
                            <label className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                name="isTrending"
                                defaultChecked={editingProduct?.isTrending || false}
                              />
                              <span>Trending</span>
                            </label>
                            <label className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                name="inStock"
                                defaultChecked={editingProduct?.inStock !== false}
                              />
                              <span>In Stock</span>
                            </label>
                          </div>

                          <Button
                            type="submit"
                            className="w-full"
                            style={{backgroundColor: 'hsl(0, 84%, 55%)', color: 'white'}}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 45%)'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                            disabled={createProductMutation.isPending || updateProductMutation.isPending}
                          >
                            {createProductMutation.isPending || updateProductMutation.isPending ? (
                              <div className="flex items-center space-x-2">
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                <span>{editingProduct ? "Updating..." : "Creating..."}</span>
                              </div>
                            ) : (
                              editingProduct ? "Update Product" : "Create Product"
                            )}
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                {/* Products Grid */}
                {loadingProducts ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => (
                      <Card key={i} className="bg-white shadow-sm">
                        <CardContent className="p-6">
                          <div className="animate-pulse">
                            <div className="h-48 bg-gray-200 rounded mb-4"></div>
                            <div className="h-4 bg-gray-200 rounded mb-2"></div>
                            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredProducts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                      <Card key={product.id} className="bg-white shadow-sm hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden">
                            {product.images && product.images.length > 0 ? (
                              <img
                                src={`/products/${encodeURIComponent(product.images[0].replace('/products/', ''))}`}
                                alt={product.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.src = "/api/placeholder/200/200";
                                }}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <Image className="w-12 h-12" />
                              </div>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <h3 className="font-semibold text-sm text-gray-900 line-clamp-2">
                              {product.name}
                            </h3>
                            
                            <div className="flex items-center space-x-2">
                              <span className="text-lg font-bold text-gray-900">₹{product.price}</span>
                              {product.originalPrice && product.originalPrice !== product.price && (
                                <span className="text-sm text-gray-500 line-through">₹{product.originalPrice}</span>
                              )}
                            </div>
                            
                            <div className="flex flex-wrap gap-1">
                              {product.isFeatured && (
                                <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800">
                                  Featured
                                </Badge>
                              )}
                              {product.isTrending && (
                                <Badge variant="secondary" className="text-xs bg-red-100 text-red-800">
                                  Trending
                                </Badge>
                              )}
                              {!product.inStock && (
                                <Badge variant="destructive" className="text-xs">
                                  Out of Stock
                                </Badge>
                              )}
                            </div>
                            
                            <div className="flex space-x-2 pt-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingProduct(product);
                                  setIsProductDialogOpen(true);
                                }}
                                className="flex-1 text-xs"
                              >
                                <Edit className="w-3 h-3 mr-1" />
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  if (confirm("Are you sure you want to delete this product?")) {
                                    deleteProductMutation.mutate(product.id);
                                  }
                                }}
                                className="flex-1 text-xs text-red-600 border-red-200 hover:bg-red-50"
                              >
                                <Trash2 className="w-3 h-3 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                    <p className="text-gray-500 mb-4">
                      {searchTerm || selectedCategory !== "all" 
                        ? "Try adjusting your search or filter criteria"
                        : "Get started by adding your first product"
                      }
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <Card className="bg-white shadow-sm border border-yellow-200">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                  <CardTitle className="text-xl font-semibold text-gray-900">Categories</CardTitle>
                  
                  <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        onClick={() => setEditingCategory(null)}
                        style={{backgroundColor: 'hsl(0, 84%, 55%)', color: 'white'}}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 45%)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                        data-testid="button-add-category"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Category
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>{editingCategory ? "Edit Category" : "Add New Category"}</DialogTitle>
                        <DialogDescription>
                          {editingCategory ? "Update category information" : "Create a new category for your products"}
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleCategorySubmit} className="space-y-4">
                        <div>
                          <Label htmlFor="category-name">Category Name</Label>
                          <Input
                            id="category-name"
                            name="name"
                            required
                            defaultValue={editingCategory?.name}
                            className="border-yellow-200 focus:border-yellow-400"
                            data-testid="input-category-name"
                          />
                        </div>

                        <div>
                          <Label htmlFor="category-description">Description</Label>
                          <Textarea
                            id="category-description"
                            name="description"
                            rows={3}
                            defaultValue={editingCategory?.description || ""}
                            className="border-yellow-200 focus:border-yellow-400"
                            data-testid="input-category-description"
                          />
                        </div>

                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="category-active"
                            name="isActive"
                            defaultChecked={editingCategory?.isActive !== false}
                            data-testid="input-category-isActive"
                          />
                          <Label htmlFor="category-active" className="cursor-pointer">Active</Label>
                        </div>

                        <Button
                          type="submit"
                          className="w-full"
                          style={{backgroundColor: 'hsl(0, 84%, 55%)', color: 'white'}}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 45%)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                          disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                          data-testid="button-submit-category"
                        >
                          {createCategoryMutation.isPending || updateCategoryMutation.isPending ? (
                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>{editingCategory ? "Updating..." : "Creating..."}</span>
                            </div>
                          ) : (
                            editingCategory ? "Update Category" : "Create Category"
                          )}
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>

              <CardContent>
                {loadingCategories ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                      <Card key={i} className="bg-white shadow-sm">
                        <CardContent className="p-4">
                          <div className="animate-pulse">
                            <div className="h-4 bg-gray-200 rounded mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : categories && categories.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categories.map((category) => (
                      <Card key={category.id} className="bg-white shadow-sm hover:shadow-md transition-shadow" data-testid={`card-category-${category.id}`}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-gray-900 text-lg" data-testid={`text-category-name-${category.id}`}>{category.name}</h3>
                            <Badge
                              variant={category.isActive ? "default" : "secondary"}
                              className={category.isActive ? "bg-green-500" : "bg-gray-400"}
                              data-testid={`badge-category-status-${category.id}`}
                            >
                              {category.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          {category.description && (
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2" data-testid={`text-category-description-${category.id}`}>
                              {category.description}
                            </p>
                          )}
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingCategory(category);
                                setIsCategoryDialogOpen(true);
                              }}
                              className="flex-1 text-xs border-yellow-200 hover:bg-yellow-50"
                              data-testid={`button-edit-category-${category.id}`}
                            >
                              <Edit className="w-3 h-3 mr-1" />
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (confirm("Are you sure you want to delete this category?")) {
                                  deleteCategoryMutation.mutate(category.id);
                                }
                              }}
                              className="flex-1 text-xs text-red-600 border-red-200 hover:bg-red-50"
                              data-testid={`button-delete-category-${category.id}`}
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Tags className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
                    <p className="text-gray-500 mb-4">Get started by adding your first category</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Banners Tab */}
          <TabsContent value="banners" className="space-y-6">
            <Card className="bg-white shadow-sm border border-yellow-200">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                  <CardTitle className="text-xl font-semibold text-gray-900">Banners</CardTitle>
                  
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      onClick={handleSeedDefaultBanners}
                      variant="outline"
                      className="border-[#8b6914] text-[#8b6914] hover:bg-[#8b6914] hover:text-white"
                      disabled={seedDefaultBannersMutation.isPending}
                      data-testid="button-seed-banners"
                    >
                      <Image className="w-4 h-4 mr-2" />
                      {seedDefaultBannersMutation.isPending ? "Adding..." : "Add Default Banners"}
                    </Button>
                    
                    <Dialog open={isBannerDialogOpen} onOpenChange={setIsBannerDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          onClick={() => setEditingBanner(null)}
                          style={{backgroundColor: 'hsl(0, 84%, 55%)', color: 'white'}}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 45%)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                          data-testid="button-add-banner"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add Banner
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{editingBanner ? "Edit Banner" : "Add New Banner"}</DialogTitle>
                        <DialogDescription>
                          {editingBanner ? "Update banner information" : "Create a new banner for your homepage"}
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleBannerSubmit} className="space-y-4">
                        <div>
                          <Label htmlFor="banner-title">Title</Label>
                          <Input
                            id="banner-title"
                            name="title"
                            required
                            defaultValue={editingBanner?.title}
                            className="border-yellow-200 focus:border-yellow-400"
                            data-testid="input-banner-title"
                          />
                        </div>

                        <div>
                          <Label htmlFor="banner-subtitle">Subtitle</Label>
                          <Input
                            id="banner-subtitle"
                            name="subtitle"
                            defaultValue={editingBanner?.subtitle || ""}
                            className="border-yellow-200 focus:border-yellow-400"
                            data-testid="input-banner-subtitle"
                          />
                        </div>

                        <div>
                          <Label htmlFor="banner-imageUrl">Image URL</Label>
                          <Input
                            id="banner-imageUrl"
                            name="imageUrl"
                            defaultValue={editingBanner?.imageUrl || ""}
                            placeholder="/images/banner.jpg"
                            className="border-yellow-200 focus:border-yellow-400"
                            data-testid="input-banner-imageUrl"
                          />
                        </div>

                        <div>
                          <Label htmlFor="banner-linkUrl">Link URL</Label>
                          <Input
                            id="banner-linkUrl"
                            name="linkUrl"
                            defaultValue={editingBanner?.linkUrl || ""}
                            placeholder="/category/featured"
                            className="border-yellow-200 focus:border-yellow-400"
                            data-testid="input-banner-linkUrl"
                          />
                        </div>

                        <div>
                          <Label htmlFor="banner-order">Order (display priority)</Label>
                          <Input
                            id="banner-order"
                            name="order"
                            type="number"
                            defaultValue={editingBanner?.order || 0}
                            className="border-yellow-200 focus:border-yellow-400"
                            data-testid="input-banner-order"
                          />
                        </div>

                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="banner-active"
                            name="isActive"
                            defaultChecked={editingBanner?.isActive !== false}
                            data-testid="input-banner-isActive"
                          />
                          <Label htmlFor="banner-active" className="cursor-pointer">Active</Label>
                        </div>

                        <Button
                          type="submit"
                          className="w-full"
                          style={{backgroundColor: 'hsl(0, 84%, 55%)', color: 'white'}}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 45%)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                          disabled={createBannerMutation.isPending || updateBannerMutation.isPending}
                          data-testid="button-submit-banner"
                        >
                          {createBannerMutation.isPending || updateBannerMutation.isPending ? (
                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>{editingBanner ? "Updating..." : "Creating..."}</span>
                            </div>
                          ) : (
                            editingBanner ? "Update Banner" : "Create Banner"
                          )}
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                {loadingBanners ? (
                  <div className="grid grid-cols-1 gap-4">
                    {[...Array(3)].map((_, i) => (
                      <Card key={i} className="bg-white shadow-sm">
                        <CardContent className="p-4">
                          <div className="animate-pulse">
                            <div className="h-6 bg-gray-200 rounded mb-2"></div>
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : banners && banners.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4">
                    {banners
                      .sort((a, b) => (a.order || 0) - (b.order || 0))
                      .map((banner) => (
                        <Card key={banner.id} className="bg-white shadow-sm hover:shadow-md transition-shadow" data-testid={`card-banner-${banner.id}`}>
                          <CardContent className="p-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0 md:space-x-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-3 mb-2">
                                  <h3 className="font-semibold text-gray-900 text-lg truncate" data-testid={`text-banner-title-${banner.id}`}>
                                    {banner.title}
                                  </h3>
                                  <Badge
                                    variant="secondary"
                                    className="bg-gray-100 text-gray-700 text-xs"
                                    data-testid={`badge-banner-order-${banner.id}`}
                                  >
                                    Order: {banner.order || 0}
                                  </Badge>
                                </div>
                                {banner.subtitle && (
                                  <p className="text-sm text-gray-600 mb-2" data-testid={`text-banner-subtitle-${banner.id}`}>
                                    {banner.subtitle}
                                  </p>
                                )}
                                <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                                  {banner.imageUrl && (
                                    <span className="truncate" data-testid={`text-banner-imageUrl-${banner.id}`}>
                                      📷 {banner.imageUrl}
                                    </span>
                                  )}
                                  {banner.linkUrl && (
                                    <span className="truncate" data-testid={`text-banner-linkUrl-${banner.id}`}>
                                      🔗 {banner.linkUrl}
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-3">
                                <div className="flex items-center space-x-2">
                                  <Label htmlFor={`switch-${banner.id}`} className="text-sm cursor-pointer">
                                    {banner.isActive ? "Visible" : "Hidden"}
                                  </Label>
                                  <Switch
                                    id={`switch-${banner.id}`}
                                    checked={banner.isActive || false}
                                    onCheckedChange={() => handleBannerToggle(banner)}
                                    data-testid={`switch-banner-active-${banner.id}`}
                                  />
                                </div>
                                
                                <div className="flex space-x-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setEditingBanner(banner);
                                      setIsBannerDialogOpen(true);
                                    }}
                                    className="text-xs border-yellow-200 hover:bg-yellow-50"
                                    data-testid={`button-edit-banner-${banner.id}`}
                                  >
                                    <Edit className="w-3 h-3 mr-1" />
                                    Edit
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      if (confirm("Are you sure you want to delete this banner?")) {
                                        deleteBannerMutation.mutate(banner.id);
                                      }
                                    }}
                                    className="text-xs text-red-600 border-red-200 hover:bg-red-50"
                                    data-testid={`button-delete-banner-${banner.id}`}
                                  >
                                    <Trash2 className="w-3 h-3 mr-1" />
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Image className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No banners found</h3>
                    <p className="text-gray-500 mb-4">Get started by adding your first banner</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <Card className="bg-white shadow-sm border border-yellow-200">
              <CardHeader>
                <CardTitle className="text-2xl font-bold" style={{color: 'hsl(225, 25%, 20%)'}}>
                  Orders Management
                </CardTitle>
                <p className="text-gray-600 mt-2">
                  View and manage all customer orders. Track order status and mark parcels as sent.
                </p>
              </CardHeader>
              <CardContent>
                {loadingOrders ? (
                  <div className="text-center py-12">
                    <div className="w-8 h-8 border-4 border-yellow-300 border-t-red-500 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading orders...</p>
                  </div>
                ) : orders && orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order: any) => {
                      const isNew = new Date().getTime() - new Date(order.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000;
                      const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      });
                      
                      return (
                        <Card key={order.id} className={`border-2 ${isNew ? 'border-green-300 bg-green-50' : 'border-gray-200'}`}>
                          <CardContent className="p-6">
                            <div className="space-y-4">
                              {/* Order Header */}
                              <div className="flex items-start justify-between pb-4 border-b border-gray-200">
                                <div className="space-y-2 flex-1">
                                  <div className="flex items-center space-x-3">
                                    <h3 className="text-lg font-bold text-gray-900">
                                      Order #{order.orderNumber}
                                    </h3>
                                    {isNew && (
                                      <Badge className="bg-green-500 text-white">NEW</Badge>
                                    )}
                                    <Badge className={
                                      order.paymentStatus === 'completed' ? 'bg-green-100 text-green-800' :
                                      order.paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-red-100 text-red-800'
                                    }>
                                      {order.paymentMethod} - {order.paymentStatus}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    <Calendar className="w-4 h-4" />
                                    <span>{orderDate}</span>
                                  </div>
                                </div>
                                
                                {/* Parcel Sent Toggle */}
                                <div className="flex items-center space-x-3 bg-white rounded-lg p-3 border border-gray-200">
                                  <div className="text-right">
                                    <p className="text-sm font-medium text-gray-700">Parcel Sent</p>
                                    <p className="text-xs text-gray-500">
                                      {order.parcelSent ? 'Delivered to customer' : 'Pending dispatch'}
                                    </p>
                                  </div>
                                  <Switch
                                    checked={order.parcelSent || false}
                                    disabled={updateParcelSentMutation.isPending}
                                    onCheckedChange={(checked) => {
                                      updateParcelSentMutation.mutate({ id: order.id, parcelSent: checked });
                                    }}
                                    className="data-[state=checked]:bg-green-500"
                                    data-testid={`toggle-parcel-sent-${order.id}`}
                                  />
                                </div>
                              </div>

                              {/* Customer Details */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-gray-200">
                                <div>
                                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Customer Information</h4>
                                  <div className="space-y-2">
                                    <div className="flex items-start space-x-2">
                                      <User className="w-4 h-4 text-gray-400 mt-0.5" />
                                      <div>
                                        <p className="text-sm font-medium text-gray-900">{order.customerName}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-start space-x-2">
                                      <Phone className="w-4 h-4 text-gray-400 mt-0.5" />
                                      <p className="text-sm text-gray-600">{order.customerPhone}</p>
                                    </div>
                                    <div className="flex items-start space-x-2">
                                      <Mail className="w-4 h-4 text-gray-400 mt-0.5" />
                                      <p className="text-sm text-gray-600">{order.customerEmail}</p>
                                    </div>
                                    <div className="flex items-start space-x-2">
                                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                                      <p className="text-sm text-gray-600">{order.customerAddress}</p>
                                    </div>
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Order Summary</h4>
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm text-gray-600">Payment Method:</span>
                                      <span className="text-sm font-medium text-gray-900">{order.paymentMethod}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm text-gray-600">Payment Status:</span>
                                      <Badge className={
                                        order.paymentStatus === 'completed' ? 'bg-green-100 text-green-800' :
                                        order.paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                      }>
                                        {order.paymentStatus}
                                      </Badge>
                                    </div>
                                    <div className="flex items-center justify-between pt-2 border-t">
                                      <span className="text-sm font-semibold text-gray-900">Total Amount:</span>
                                      <div className="flex items-center space-x-1">
                                        <IndianRupee className="w-4 h-4" />
                                        <span className="text-lg font-bold text-gray-900">
                                          {Number(order.totalAmount).toLocaleString()}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Order Items - You can expand this later to fetch and show items */}
                              <div>
                                <h4 className="text-sm font-semibold text-gray-700 mb-2">Order Details</h4>
                                <p className="text-xs text-gray-500">
                                  {order.deliveryNotes || 'No additional notes'}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                    <p className="text-gray-500">Orders will appear here once customers start placing them</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}