const ProductDetailView = {
  props: ['productId', 'currentUser'],
  emits: ['navigate'],
  data() {
    return { product: null, loading: true, qty: 1, orderMsg: '', orderErr: '' };
  },
  mounted() { this.load(); },
  methods: {
    async load() {
      try { this.product = await api.getProduct(this.productId); }
      catch(e) { this.product = null; }
      finally { this.loading = false; }
    },
    async order() {
      this.orderErr = ''; this.orderMsg = '';
      if (!this.currentUser) { this.$emit('navigate', 'login'); return; }
      try {
        await api.createOrder({ productId: this.product.id, quantite: this.qty });
        this.orderMsg = 'Commande passée avec succès.';
        this.product.stockQuantity -= this.qty;
      } catch(e) { this.orderErr = e.message; }
    },
    stockLabel(p) {
      if (!p) return '';
      if (p.stockQuantity === 0) return 'Rupture de stock';
      if (p.stockQuantity <= 5) return p.stockQuantity + ' unité(s) restante(s)';
      return 'En stock';
    }
  },
  template: `
    <div class="container">
      <div style="margin-bottom:1.5rem">
        <button class="btn btn-outline btn-sm" @click="$emit('navigate','home')">← Retour au catalogue</button>
      </div>

      <div v-if="loading" class="loader">Chargement du produit...</div>
      <div v-else-if="!product" class="empty"><p class="empty-title">Produit introuvable.</p></div>

      <div v-else style="display:grid;grid-template-columns:1fr 380px;gap:2rem;align-items:start">

        <!-- Infos produit -->
        <div>
          <div class="card" style="margin-bottom:1rem">
            <div style="height:280px;background:var(--bg);border-radius:var(--radius);display:flex;align-items:center;justify-content:center;margin-bottom:1.5rem;border:1px solid var(--border)">
              <span style="font-size:13px;color:var(--subtle)">Aucune image disponible</span>
            </div>
            <span v-if="product.category" class="product-cat" style="display:block;margin-bottom:8px">{{ product.category }}</span>
            <h2 style="font-size:20px;font-weight:600;margin-bottom:10px">{{ product.name }}</h2>
            <p style="color:var(--muted);font-size:14px;line-height:1.7">{{ product.description || 'Aucune description disponible.' }}</p>
          </div>
        </div>

        <!-- Panneau commande -->
        <div>
          <div class="card">
            <div class="section-head"><h2>Passer commande</h2></div>
            <div style="margin-bottom:1rem">
              <div style="font-size:26px;font-weight:600;margin-bottom:6px">{{ product.price?.toFixed(2) }} €</div>
              <div style="font-size:13px" :class="product.stockQuantity===0?'stock-out':product.stockQuantity<=5?'stock-low':''">
                {{ stockLabel(product) }}
              </div>
            </div>

            <div v-if="orderMsg" class="alert alert-success">{{ orderMsg }}</div>
            <div v-if="orderErr" class="alert alert-error">{{ orderErr }}</div>

            <div class="form-group">
              <label>Quantité</label>
              <input type="number" v-model.number="qty" :min="1" :max="product.stockQuantity" />
            </div>

            <div style="background:var(--bg);border-radius:var(--radius);padding:12px 14px;margin-bottom:1rem">
              <span style="font-size:13px;color:var(--muted)">Sous-total</span>
              <span style="float:right;font-weight:600">{{ (product.price * qty).toFixed(2) }} €</span>
            </div>

            <button class="btn btn-primary btn-full" :disabled="product.stockQuantity===0" @click="order">
              {{ product.stockQuantity===0 ? 'Indisponible' : 'Ajouter au panier' }}
            </button>
          </div>
        </div>

      </div>
    </div>
  `
};
