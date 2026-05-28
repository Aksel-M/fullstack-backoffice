const HomeView = {
  props: ['currentUser'],
  emits: ['navigate'],
  data() {
    return {
      products: [], totalPages: 0, currentPage: 0, totalItems: 0,
      search: '', categoryFilter: '',
      loading: false,
      orderModal: null, orderQty: 1, orderMsg: '', orderErr: ''
    };
  },
  mounted() { this.loadProducts(); },
  methods: {
    async loadProducts(page = 0) {
      this.loading = true;
      try {
        if (this.search || this.categoryFilter) {
          const list = await api.searchProducts(this.search, this.categoryFilter);
          this.products = list; this.totalPages = 1; this.totalItems = list.length;
        } else {
          const data = await api.getProducts(page, 12);
          this.products = data.content; this.totalPages = data.totalPages;
          this.totalItems = data.totalElements || data.content.length;
          this.currentPage = page;
        }
      } catch(e) { console.error(e); }
      finally { this.loading = false; }
    },
    stockInfo(p) {
      if (p.stockQuantity === 0) return { label: 'Rupture', cls: 'out' };
      if (p.stockQuantity <= 5) return { label: p.stockQuantity + ' restant(s)', cls: 'low' };
      return { label: 'En stock', cls: 'ok' };
    },
    openOrder(p) {
      if (!this.currentUser) { this.$emit('navigate', 'login'); return; }
      this.orderModal = p; this.orderQty = 1; this.orderMsg = ''; this.orderErr = '';
    },
    async confirmOrder() {
      this.orderErr = '';
      try {
        await api.createOrder({ productId: this.orderModal.id, quantite: this.orderQty });
        this.orderMsg = 'Commande passée avec succès.';
        setTimeout(() => { this.orderModal = null; this.loadProducts(this.currentPage); }, 1500);
      } catch(e) { this.orderErr = e.message; }
    }
  },
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Catalogue produits</h1>
        <p>{{ totalItems }} références disponibles — recherchez, filtrez et commandez.</p>
      </div>

      <div class="search-row">
        <div class="search-input-wrap">
          <svg class="search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="8.5" cy="8.5" r="5.5"/><path d="M14 14l3 3"/>
          </svg>
          <input v-model="search" placeholder="Rechercher un produit..." @input="loadProducts(0)" />
        </div>
        <input class="filter-input" v-model="categoryFilter" placeholder="Catégorie" @input="loadProducts(0)" />
        <span v-if="!loading" class="search-count">{{ totalItems }} résultat(s)</span>
      </div>

      <div v-if="loading" class="loader">Chargement des produits...</div>

      <div v-else-if="products.length === 0" class="empty">
        <div class="empty-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="1.5"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m12-9l2 9m-9-4h4"/></svg>
        </div>
        <p class="empty-title">Aucun produit trouvé</p>
        <p class="empty-sub">Modifiez vos critères de recherche ou explorez toutes les catégories.</p>
        <button class="btn btn-outline" @click="search='';categoryFilter='';loadProducts(0)">Réinitialiser les filtres</button>
      </div>

      <div v-else class="grid-3">
        <div v-for="p in products" :key="p.id" class="product-card">
          <div class="product-thumb">
            <img v-if="p.lienImage" :src="p.lienImage" :alt="p.name" @error="$event.target.style.display='none'" />
            <div v-if="!p.lienImage" class="product-thumb-placeholder">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--subtle)" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
            </div>
            <span v-if="p.category" class="product-cat-pill">{{ p.category }}</span>
          </div>
          <div class="product-body">
            <p class="product-name">{{ p.name }}</p>
            <p class="product-desc">{{ p.description || 'Aucune description disponible.' }}</p>
          </div>
          <div class="product-footer">
            <div>
              <div class="product-price">{{ p.price?.toFixed(2) }} €</div>
              <div class="product-stock-row">
                <span class="stock-dot" :class="stockInfo(p).cls"></span>
                <span class="product-stock" :class="stockInfo(p).cls==='ok'?'':('stock-'+stockInfo(p).cls)">{{ stockInfo(p).label }}</span>
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0">
              <button class="btn btn-outline btn-sm" @click="$emit('navigate','product-'+p.id)">Voir</button>
              <button class="btn btn-primary btn-sm" :disabled="p.stockQuantity===0" @click="openOrder(p)">Commander</button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="totalPages > 1" class="pagination">
        <button class="btn btn-outline btn-sm" :disabled="currentPage===0" @click="loadProducts(currentPage-1)">← Précédent</button>
        <span>{{ currentPage + 1 }} / {{ totalPages }}</span>
        <button class="btn btn-outline btn-sm" :disabled="currentPage>=totalPages-1" @click="loadProducts(currentPage+1)">Suivant →</button>
      </div>

      <!-- Modal commande -->
      <div v-if="orderModal" class="modal-overlay" @click.self="orderModal=null">
        <div class="modal">
          <div class="modal-header">
            <h3>Passer une commande</h3>
            <button class="modal-close" @click="orderModal=null">×</button>
          </div>
          <p style="font-size:14px;color:var(--muted);margin-bottom:1.25rem">{{ orderModal.name }}</p>
          <div v-if="orderMsg" class="alert alert-success">{{ orderMsg }}</div>
          <div v-if="orderErr" class="alert alert-error">{{ orderErr }}</div>
          <div class="form-group">
            <label>Quantité</label>
            <input type="number" v-model.number="orderQty" :min="1" :max="orderModal.stockQuantity" />
            <span style="font-size:12px;color:var(--muted);margin-top:4px;display:block">{{ orderModal.stockQuantity }} unité(s) disponible(s)</span>
          </div>
          <div class="order-summary">
            <div class="order-summary-row"><span>Prix unitaire</span><span>{{ orderModal.price?.toFixed(2) }} €</span></div>
            <div class="order-summary-row"><span>Quantité</span><span>× {{ orderQty }}</span></div>
            <div class="order-summary-row"><span>Total</span><span class="total">{{ (orderModal.price * orderQty).toFixed(2) }} €</span></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" @click="orderModal=null">Annuler</button>
            <button class="btn btn-primary" @click="confirmOrder">Confirmer</button>
          </div>
        </div>
      </div>
    </div>
  `
};
