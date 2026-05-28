const AdminView = {
  props: ['currentUser'],
  data() {
    return {
      tab: 'stats',
      stats: null, users: [], products: [], orders: [],
      loading: false,
      productModal: false, editingProduct: null,
      productForm: { name:'', description:'', price:'', category:'', stockQuantity:'', lienImage:'' },
      statusLabels: { PENDING:'En attente', PROCESSING:'En cours', SHIPPED:'Expédié', DELIVERED:'Livré' },
      statusOptions: ['PENDING','PROCESSING','SHIPPED','DELIVERED'],
      msg: '', err: ''
    };
  },
  mounted() { this.loadTab('stats'); },
  methods: {
    async loadTab(t) {
      this.tab = t; this.loading = true; this.msg = ''; this.err = '';
      try {
        if (t==='stats') this.stats = await api.getStats();
        if (t==='users') this.users = await api.getUsers();
        if (t==='products') { const d = await api.getProducts(0, 100); this.products = d.content; }
        if (t==='orders') this.orders = await api.getAllOrders();
      } catch(e) { this.err = e.message; }
      finally { this.loading = false; }
    },
    async updateRole(u, role) {
      try { await api.updateUserRole(u.id, role); u.role = role; this.msg = 'Rôle mis à jour.'; }
      catch(e) { this.err = e.message; }
    },
    async toggleUser(u) {
      try { await api.toggleUser(u.id, !u.enabled); u.enabled = !u.enabled; }
      catch(e) { this.err = e.message; }
    },
    async deleteUser(u) {
      if (!confirm('Supprimer cet utilisateur ?')) return;
      try { await api.deleteUser(u.id); this.users = this.users.filter(x=>x.id!==u.id); }
      catch(e) { this.err = e.message; }
    },
    openCreate() {
      this.editingProduct = null;
      this.productForm = { name:'', description:'', price:'', category:'', stockQuantity:'', lienImage:'' };
      this.productModal = true;
    },
    openEdit(p) {
      this.editingProduct = p;
      this.productForm = { name:p.name, description:p.description, price:p.price, category:p.category, stockQuantity:p.stockQuantity, lienImage:p.lienImage };
      this.productModal = true;
    },
    async saveProduct() {
      try {
        const d = { ...this.productForm, price: parseFloat(this.productForm.price), stockQuantity: parseInt(this.productForm.stockQuantity) };
        if (this.editingProduct) { await api.updateProduct(this.editingProduct.id, d); this.msg = 'Produit modifié.'; }
        else { await api.createProduct(d); this.msg = 'Produit créé.'; }
        this.productModal = false; this.loadTab('products');
      } catch(e) { this.err = e.message; }
    },
    async deleteProduct(p) {
      if (!confirm('Supprimer ce produit ?')) return;
      try { await api.deleteProduct(p.id); this.products = this.products.filter(x=>x.id!==p.id); }
      catch(e) { this.err = e.message; }
    },
    async updateStatus(o, status) {
      try { await api.updateOrderStatus(o.id, status); o.status = status; }
      catch(e) { this.err = e.message; }
    },
    badgeClass(s) { return 'badge badge-' + (s||'').toLowerCase(); },
    formatDate(d) { return d ? new Date(d).toLocaleDateString('fr-FR') : '—'; }
  },
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Administration</h1>
        <p>Gérez les produits, les utilisateurs et les commandes de la plateforme.</p>
      </div>

      <div v-if="msg" class="alert alert-success">{{ msg }}</div>
      <div v-if="err" class="alert alert-error">{{ err }}</div>

      <div class="tabs">
        <span :class="['tab', tab==='stats'?'active':'']" @click="loadTab('stats')">Tableau de bord</span>
        <span :class="['tab', tab==='products'?'active':'']" @click="loadTab('products')">Produits</span>
        <span :class="['tab', tab==='users'?'active':'']" @click="loadTab('users')">Utilisateurs</span>
        <span :class="['tab', tab==='orders'?'active':'']" @click="loadTab('orders')">Commandes</span>
      </div>

      <div v-if="loading" class="loader">Chargement...</div>

      <!-- STATS -->
      <div v-if="tab==='stats' && !loading && stats">
        <div class="section-block">
          <div class="section-head"><h2>Vue d'ensemble</h2><span>Données en temps réel</span></div>
          <div class="grid-4">
            <div class="stat-card">
              <div class="stat-label">Utilisateurs</div>
              <div class="stat-num">{{ stats.totalUsers }}</div>
              <div class="stat-sub">comptes enregistrés</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Produits</div>
              <div class="stat-num">{{ stats.totalProducts }}</div>
              <div class="stat-sub">références actives</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Commandes</div>
              <div class="stat-num">{{ stats.totalOrders }}</div>
              <div class="stat-sub">passées au total</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Chiffre d'affaires</div>
              <div class="stat-num">{{ stats.totalRevenu?.toFixed(0) }} €</div>
              <div class="stat-sub">revenu cumulé</div>
            </div>
          </div>
        </div>
      </div>

      <!-- PRODUITS -->
      <div v-if="tab==='products' && !loading">
        <div class="section-block">
          <div class="section-head">
            <h2>Gestion des produits</h2>
            <button class="btn btn-primary btn-sm" @click="openCreate">Ajouter un produit</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Réf.</th><th>Nom</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Actions</th></tr>
              </thead>
              <tbody>
                <tr v-for="p in products" :key="p.id">
                  <td style="color:var(--muted)">#{{ p.id }}</td>
                  <td style="font-weight:500">{{ p.name }}</td>
                  <td>{{ p.category || '—' }}</td>
                  <td>{{ p.price?.toFixed(2) }} €</td>
                  <td :class="p.stockQuantity===0?'stock-out':p.stockQuantity<=5?'stock-low':''">{{ p.stockQuantity }}</td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn btn-outline btn-sm" @click="openEdit(p)">Modifier</button>
                      <button class="btn btn-danger btn-sm" @click="deleteProduct(p)">Supprimer</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- UTILISATEURS -->
      <div v-if="tab==='users' && !loading">
        <div class="section-block">
          <div class="section-head">
            <h2>Gestion des utilisateurs</h2>
            <span>{{ users.length }} compte(s)</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Réf.</th><th>Nom d'utilisateur</th><th>E-mail</th><th>Rôle</th><th>Statut</th><th>Actions</th></tr>
              </thead>
              <tbody>
                <tr v-for="u in users" :key="u.id">
                  <td style="color:var(--muted)">#{{ u.id }}</td>
                  <td style="font-weight:500">{{ u.username }}</td>
                  <td style="color:var(--muted)">{{ u.email }}</td>
                  <td>
                    <select :value="u.role" @change="updateRole(u, $event.target.value)"
                      style="padding:4px 8px;border-radius:6px;border:1px solid var(--border);font-size:12px;font-family:inherit;background:var(--surface)">
                      <option>USER</option>
                      <option>ADMIN</option>
                    </select>
                  </td>
                  <td>
                    <span :style="{color: u.enabled ? 'var(--success)' : 'var(--danger)', fontWeight:'500', fontSize:'13px'}">
                      {{ u.enabled ? 'Actif' : 'Désactivé' }}
                    </span>
                  </td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn btn-outline btn-sm" @click="toggleUser(u)">{{ u.enabled ? 'Désactiver' : 'Activer' }}</button>
                      <button class="btn btn-danger btn-sm" @click="deleteUser(u)">Supprimer</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- COMMANDES -->
      <div v-if="tab==='orders' && !loading">
        <div class="section-block">
          <div class="section-head">
            <h2>Suivi des commandes</h2>
            <span>{{ orders.length }} commande(s)</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Réf.</th><th>Utilisateur</th><th>Produit</th><th>Qté</th><th>Total</th><th>Statut</th><th>Date</th></tr>
              </thead>
              <tbody>
                <tr v-for="o in orders" :key="o.id">
                  <td style="color:var(--muted)">#{{ o.id }}</td>
                  <td style="font-weight:500">{{ o.user?.username || '—' }}</td>
                  <td>{{ o.product?.name || '—' }}</td>
                  <td>{{ o.quantite }}</td>
                  <td style="font-weight:500">{{ o.totalAmount?.toFixed(2) }} €</td>
                  <td>
                    <select :value="o.status" @change="updateStatus(o, $event.target.value)"
                      style="padding:4px 8px;border-radius:6px;border:1px solid var(--border);font-size:12px;font-family:inherit;background:var(--surface)">
                      <option v-for="s in statusOptions" :key="s" :value="s">{{ statusLabels[s] }}</option>
                    </select>
                  </td>
                  <td style="color:var(--muted)">{{ formatDate(o.orderDate) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- MODAL PRODUIT -->
      <div v-if="productModal" class="modal-overlay" @click.self="productModal=false">
        <div class="modal">
          <div class="modal-header">
            <h3>{{ editingProduct ? 'Modifier le produit' : 'Ajouter un produit' }}</h3>
            <button class="modal-close" @click="productModal=false">×</button>
          </div>
          <div class="form-group">
            <label>Nom du produit</label>
            <input v-model="productForm.name" placeholder="ex. Casque audio" />
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea v-model="productForm.description" placeholder="Description du produit..."></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Prix (€)</label>
              <input type="number" v-model="productForm.price" placeholder="0.00" />
            </div>
            <div class="form-group">
              <label>Stock</label>
              <input type="number" v-model="productForm.stockQuantity" placeholder="0" />
            </div>
          </div>
          <div class="form-group">
            <label>Catégorie</label>
            <input v-model="productForm.category" placeholder="ex. Électronique" />
          </div>
          <div class="form-group">
            <label>URL de l'image</label>
            <input v-model="productForm.lienImage" placeholder="https://..." />
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" @click="productModal=false">Annuler</button>
            <button class="btn btn-primary" @click="saveProduct">{{ editingProduct ? 'Enregistrer les modifications' : 'Créer le produit' }}</button>
          </div>
        </div>
      </div>
    </div>
  `
};
