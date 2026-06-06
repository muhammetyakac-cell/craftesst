'use client'

import { use, useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { 
  FolderTree, 
  Plus, 
  Settings, 
  CheckCircle2, 
  XCircle, 
  Sparkles,
  Tag
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { createCategory, updateCategory } from '@/app/actions/admin/categories'

export default function CategoriesAdminPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<any[]>([])

  // Modal and Form States
  const [editingCategory, setEditingCategory] = useState<any | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [formLoading, setFormLoading] = useState(false)

  // Form fields
  const [slug, setSlug] = useState('')
  const [nameEN, setNameEN] = useState('')
  const [nameNL, setNameNL] = useState('')
  const [nameFR, setNameFR] = useState('')
  const [tokenCost, setTokenCost] = useState('1')
  const [icon, setIcon] = useState('Wrench')

  const loadData = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('service_categories')
      .select('*')
      .order('id', { ascending: true })

    if (data) {
      setCategories(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [supabase])

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!slug || !nameEN || !nameNL || !nameFR) {
      alert("Lütfen tüm zorunlu alanları doldurun.")
      return
    }

    setFormLoading(true)
    const res = await createCategory({
      slug: slug.trim().toLowerCase(),
      nameEN,
      nameNL,
      nameFR,
      tokenCost: parseInt(tokenCost),
      icon
    })

    if (res.success) {
      alert("Hizmet kategorisi başarıyla oluşturuldu!")
      setSlug('')
      setNameEN('')
      setNameNL('')
      setNameFR('')
      setTokenCost('1')
      setIcon('Wrench')
      setShowAddForm(false)
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setFormLoading(false)
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCategory) return

    setFormLoading(true)
    const res = await updateCategory(editingCategory.id, {
      nameEN: editingCategory.name_en,
      nameNL: editingCategory.name_nl,
      nameFR: editingCategory.name_fr,
      tokenCost: parseInt(editingCategory.token_cost),
      icon: editingCategory.icon,
      isActive: editingCategory.is_active
    })

    if (res.success) {
      alert("Kategori başarıyla güncellendi!")
      setEditingCategory(null)
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setFormLoading(false)
  }

  const handleToggleActive = async (cat: any) => {
    const res = await updateCategory(cat.id, {
      nameEN: cat.name_en,
      nameNL: cat.name_nl,
      nameFR: cat.name_fr,
      tokenCost: cat.token_cost,
      icon: cat.icon,
      isActive: !cat.is_active
    })

    if (res.success) {
      setCategories(prev => 
        prev.map(c => c.id === cat.id ? { ...c, is_active: !cat.is_active } : c)
      )
    } else {
      alert("Hata: " + res.error)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full mb-3" />
        <p className="text-muted-foreground text-sm">Hizmet kategorileri yükleniyor...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 relative">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Kategori Yönetimi</span>
            <FolderTree className="h-6 w-6 text-cyan-500" />
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Platformdaki hizmet kollarını listeleyin, yeni iş kolları tanımlayın ve teklif token maliyetlerini düzenleyin.</p>
        </div>
        <Button
          onClick={() => setShowAddForm(true)}
          className="sm:w-auto bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-bold h-11 rounded-xl shadow-lg shadow-cyan-500/20 border-0 flex items-center gap-1"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Yeni Kategori</span>
        </Button>
      </div>

      {/* Categories Table Card */}
      <Card className="border border-white/5 bg-gray-900 shadow-xl overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            {/* Desktop Table View */}
            <table className="hidden lg:table w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-950 text-muted-foreground text-xs font-bold uppercase tracking-wider border-b border-white/5">
                  <th className="py-4 px-5">Slug / Kod</th>
                  <th className="py-4 px-5">Kategori Adı (EN)</th>
                  <th className="py-4 px-5">Kategori Adı (NL)</th>
                  <th className="py-4 px-5">Kategori Adı (FR)</th>
                  <th className="py-4 px-5 text-center">Teklif Maliyeti</th>
                  <th className="py-4 px-5 text-center">Durum</th>
                  <th className="py-4 px-5 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-4 px-5 font-mono text-cyan-400 text-xs font-bold">
                      {cat.slug}
                    </td>
                    <td className="py-4 px-5 text-white font-semibold">{cat.name_en}</td>
                    <td className="py-4 px-5 text-muted-foreground font-semibold">{cat.name_nl}</td>
                    <td className="py-4 px-5 text-muted-foreground font-semibold">{cat.name_fr}</td>
                    <td className="py-4 px-5 text-center font-bold">
                      <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20 px-2.5 py-0.5">
                        🪙 {cat.token_cost} token
                      </Badge>
                    </td>
                    <td className="py-4 px-5 text-center">
                      <label className="relative inline-flex items-center cursor-pointer mx-auto justify-center">
                        <input
                          type="checkbox"
                          checked={cat.is_active}
                          onChange={() => handleToggleActive(cat)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                      </label>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingCategory(cat)}
                        className="text-muted-foreground hover:text-white rounded-lg hover:bg-white/5 font-semibold text-xs border border-transparent hover:border-white/5"
                      >
                        <Settings className="h-4 w-4 mr-1 text-muted-foreground" />
                        Düzenle
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile/Tablet Card View */}
            <div className="lg:hidden p-4 grid gap-4 bg-gray-950">
              {categories.map((cat) => (
                <div key={cat.id} className="bg-gray-900 border border-white/10 rounded-xl p-4 space-y-4 shadow-sm relative">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-cyan-400 text-sm font-extrabold">{cat.slug}</span>
                    <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20 px-2.5 py-0.5 font-bold">
                      🪙 {cat.token_cost} token
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm bg-gray-950/50 p-3 rounded-lg border border-white/5">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 text-xs font-bold">EN:</span>
                      <span className="text-white font-semibold">{cat.name_en}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 text-xs font-bold">NL:</span>
                      <span className="text-muted-foreground font-semibold">{cat.name_nl}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 text-xs font-bold">FR:</span>
                      <span className="text-muted-foreground font-semibold">{cat.name_fr}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground font-semibold">Durum:</span>
                      <label className="relative inline-flex items-center cursor-pointer justify-center scale-90">
                        <input
                          type="checkbox"
                          checked={cat.is_active}
                          onChange={() => handleToggleActive(cat)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                      </label>
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingCategory(cat)}
                      className="text-muted-foreground border-white/10 hover:bg-white/5 font-bold h-8 text-xs px-3 rounded-lg"
                    >
                      <Settings className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                      Düzenle
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Category Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-gray-900 border-white/10 text-white shadow-2xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-extrabold flex items-center gap-2">
                <Tag className="h-5 w-5 text-cyan-500" />
                Yeni Hizmet Kategorisi Tanımla
              </CardTitle>
              <CardDescription className="text-muted-foreground text-xs">
                Sisteme yeni bir iş alanı tanımlayın. Bu alan hemen müşterilerin ilan açma sihirbazında listelenecektir.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="catSlug" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Slug / Sistem Kodu *</Label>
                    <Input
                      id="catSlug"
                      required
                      placeholder="Örn: plumber, cleaning"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      className="h-10 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-700 focus-visible:ring-cyan-500/30 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="catCost" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Teklif Token Maliyeti *</Label>
                    <select
                      id="catCost"
                      value={tokenCost}
                      onChange={(e) => setTokenCost(e.target.value)}
                      className="w-full h-10 px-3 bg-gray-950 border border-white/10 text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-cyan-500/30 text-sm"
                    >
                      <option value="1">1 Token</option>
                      <option value="2">2 Token</option>
                      <option value="3">3 Token</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="catNameEN" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">İngilizce Başlık (EN) *</Label>
                  <Input
                    id="catNameEN"
                    required
                    placeholder="Örn: Plumbing Services"
                    value={nameEN}
                    onChange={(e) => setNameEN(e.target.value)}
                    className="h-10 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-700 focus-visible:ring-cyan-500/30 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="catNameNL" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Felemenkçe Başlık (NL) *</Label>
                  <Input
                    id="catNameNL"
                    required
                    placeholder="Örn: Loodgieter diensten"
                    value={nameNL}
                    onChange={(e) => setNameNL(e.target.value)}
                    className="h-10 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-700 focus-visible:ring-cyan-500/30 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="catNameFR" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Fransızca Başlık (FR) *</Label>
                  <Input
                    id="catNameFR"
                    required
                    placeholder="Örn: Services de plomberie"
                    value={nameFR}
                    onChange={(e) => setNameFR(e.target.value)}
                    className="h-10 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-700 focus-visible:ring-cyan-500/30 text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/5">
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-1 border border-white/10 hover:bg-white/5 text-muted-foreground rounded-xl font-bold h-11"
                    onClick={() => setShowAddForm(false)}
                  >
                    Vazgeç
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white rounded-xl font-bold h-11 border-0 shadow-lg shadow-cyan-500/20"
                    disabled={formLoading}
                  >
                    {formLoading ? 'Oluşturuluyor...' : 'Kategoriyi Ekle'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Category Form Modal */}
      {editingCategory && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-gray-900 border-white/10 text-white shadow-2xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-extrabold flex items-center gap-2">
                <Settings className="h-5 w-5 text-cyan-500" />
                Kategori Düzenle ({editingCategory.slug})
              </CardTitle>
              <CardDescription className="text-muted-foreground text-xs">
                Kategori tanımlama başlıklarını, token maliyetlerini ve durumunu güncelleyin.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleEditSubmit} className="space-y-4">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider block">Slug (Sistem Kodu)</Label>
                    <div className="h-10 bg-gray-950/60 border border-white/5 text-gray-500 rounded-xl flex items-center px-3 font-mono text-xs select-none">
                      {editingCategory.slug}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editCost" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Teklif Token Maliyeti *</Label>
                    <select
                      id="editCost"
                      value={editingCategory.token_cost}
                      onChange={(e) => setEditingCategory({ ...editingCategory, token_cost: parseInt(e.target.value) })}
                      className="w-full h-10 px-3 bg-gray-950 border border-white/10 text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-cyan-500/30 text-sm"
                    >
                      <option value="1">1 Token</option>
                      <option value="2">2 Token</option>
                      <option value="3">3 Token</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="editNameEN" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">İngilizce Başlık (EN) *</Label>
                  <Input
                    id="editNameEN"
                    required
                    value={editingCategory.name_en}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name_en: e.target.value })}
                    className="h-10 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-700 focus-visible:ring-cyan-500/30 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="editNameNL" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Felemenkçe Başlık (NL) *</Label>
                  <Input
                    id="editNameNL"
                    required
                    value={editingCategory.name_nl}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name_nl: e.target.value })}
                    className="h-10 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-700 focus-visible:ring-cyan-500/30 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="editNameFR" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Fransızca Başlık (FR) *</Label>
                  <Input
                    id="editNameFR"
                    required
                    value={editingCategory.name_fr}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name_fr: e.target.value })}
                    className="h-10 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-700 focus-visible:ring-cyan-500/30 text-sm"
                  />
                </div>

                {/* Edit Active Switch */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950/50 border border-white/5">
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-white uppercase tracking-wider">Kategori Aktifliği</div>
                    <div className="text-[10px] text-gray-500">Müşterilere gösterim durumu</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingCategory.is_active}
                      onChange={() => setEditingCategory({ ...editingCategory, is_active: !editingCategory.is_active })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/5">
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-1 border border-white/10 hover:bg-white/5 text-muted-foreground rounded-xl font-bold h-11"
                    onClick={() => setEditingCategory(null)}
                  >
                    Vazgeç
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white rounded-xl font-bold h-11 border-0 shadow-lg shadow-cyan-500/20"
                    disabled={formLoading}
                  >
                    {formLoading ? 'Güncelleniyor...' : 'Kategoriyi Güncelle'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
